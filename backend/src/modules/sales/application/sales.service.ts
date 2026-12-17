import { Inject, Injectable } from '@nestjs/common';
import { OpportunityStage } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
  ForbiddenResourceException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { AuditService } from '../../audit/application/audit.service';
import type { OpportunityEntity } from '../domain/opportunity.entity';
import {
  OPPORTUNITY_REPOSITORY,
  type OpportunityRepository,
} from '../domain/opportunity.repository';

const STAGE_DEFAULT_PROBABILITY: Record<OpportunityStage, number> = {
  NEW: 10,
  QUALIFIED: 30,
  PROPOSAL: 60,
  NEGOTIATION: 80,
  WON: 100,
  LOST: 0,
};

function isClosedStage(stage: OpportunityStage): boolean {
  return stage === OpportunityStage.WON || stage === OpportunityStage.LOST;
}

@Injectable()
export class SalesService {
  constructor(
    @Inject(OPPORTUNITY_REPOSITORY)
    private readonly opportunityRepository: OpportunityRepository,
    private readonly auditService: AuditService,
  ) {}

  async list(
    actor: AuthenticatedUser,
    query: {
      page: number;
      limit: number;
      search?: string;
      stage?: OpportunityStage;
      customerId?: string;
    },
  ): Promise<ApiSuccessResponse<OpportunityEntity[], PaginationMeta>> {
    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (hasGlobalScope) {
      const { items, total } = await this.opportunityRepository.findPaginated(query);
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    const employeeId = await this.opportunityRepository.findEmployeeIdByUserId(actor.id);
    if (!employeeId) {
      return createPaginatedResponse([], 0, query.page, query.limit);
    }

    const { items, total } = await this.opportunityRepository.findPaginated({
      ...query,
      scopedEmployeeId: employeeId,
    });
    return createPaginatedResponse(items, total, query.page, query.limit);
  }

  async getById(id: string, actor: AuthenticatedUser): Promise<OpportunityEntity> {
    const opportunity = await this.opportunityRepository.findById(id);
    if (!opportunity) {
      throw new EntityNotFoundException('Opportunity', id);
    }

    await this.assertActorCanAccessOpportunity(actor, opportunity);
    return opportunity;
  }

  async create(
    input: {
      customerId: string;
      ownerEmployeeId?: string;
      title: string;
      description?: string;
      stage?: OpportunityStage;
      amount?: number;
      currency?: string;
      probability?: number;
      expectedCloseDate?: string;
      lostReason?: string;
    },
    actor: AuthenticatedUser,
    meta: { ipAddress?: string | null; userAgent?: string | null } = {},
  ): Promise<OpportunityEntity> {
    const customerExists = await this.opportunityRepository.customerExists(input.customerId);
    if (!customerExists) {
      throw new EntityNotFoundException('Customer', input.customerId);
    }

    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    let ownerEmployeeId: string | null = null;

    if (hasGlobalScope) {
      ownerEmployeeId =
        input.ownerEmployeeId ??
        (await this.opportunityRepository.findPrimaryEmployeeIdForCustomer(input.customerId)) ??
        (await this.opportunityRepository.findEmployeeIdByUserId(actor.id));
    } else {
      const actorEmployeeId = await this.opportunityRepository.findEmployeeIdByUserId(actor.id);
      if (!actorEmployeeId) {
        throw new ForbiddenResourceException('Only employees can own sales opportunities.');
      }
      const isAssigned = await this.opportunityRepository.isCustomerAssignedToEmployee(
        input.customerId,
        actorEmployeeId,
      );
      if (!isAssigned) {
        throw new ForbiddenResourceException(
          'You can only create opportunities for customers assigned to you.',
        );
      }
      ownerEmployeeId = actorEmployeeId;
    }

    if (!ownerEmployeeId) {
      throw new BusinessRuleViolationException(
        'An ownerEmployeeId is required because the customer has no assigned employee.',
      );
    }

    const employeeExists = await this.opportunityRepository.employeeExists(ownerEmployeeId);
    if (!employeeExists) {
      throw new EntityNotFoundException('Employee', ownerEmployeeId);
    }

    const stage = input.stage ?? OpportunityStage.NEW;
    const probability = input.probability ?? STAGE_DEFAULT_PROBABILITY[stage];
    const currency =
      input.currency?.trim().toUpperCase() ||
      (await this.opportunityRepository.getDefaultCurrency());
    const parsedCloseDate = input.expectedCloseDate ? new Date(input.expectedCloseDate) : null;
    if (parsedCloseDate && Number.isNaN(parsedCloseDate.getTime())) {
      throw new BusinessRuleViolationException('Invalid expectedCloseDate provided.');
    }

    const created = await this.opportunityRepository.create({
      customerId: input.customerId,
      ownerEmployeeId,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      stage,
      amount: input.amount ?? 0,
      currency,
      probability,
      expectedCloseDate: parsedCloseDate,
      closedAt: isClosedStage(stage) ? new Date() : null,
      lostReason: stage === OpportunityStage.LOST ? input.lostReason?.trim() || null : null,
    });

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'OPPORTUNITY_CREATED',
      entityType: 'Opportunity',
      entityId: created.id,
      newData: {
        title: created.title,
        customerId: created.customerId,
        stage: created.stage,
        amount: created.amount,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return created;
  }

  async update(
    id: string,
    input: {
      title?: string;
      description?: string;
      stage?: OpportunityStage;
      amount?: number;
      currency?: string;
      probability?: number;
      expectedCloseDate?: string;
      lostReason?: string;
      ownerEmployeeId?: string;
    },
    actor: AuthenticatedUser,
    meta: { ipAddress?: string | null; userAgent?: string | null } = {},
  ): Promise<OpportunityEntity> {
    const existing = await this.getById(id, actor);

    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (input.ownerEmployeeId && !hasGlobalScope) {
      throw new ForbiddenResourceException('Only administrators can reassign opportunity owners.');
    }

    const nextStage = input.stage ?? existing.stage;
    let closedAt: Date | null | undefined;
    if (input.stage !== undefined) {
      if (isClosedStage(nextStage) && !existing.closedAt) {
        closedAt = new Date();
      } else if (!isClosedStage(nextStage) && existing.closedAt) {
        closedAt = null;
      }
    }

    const probability =
      input.probability ??
      (input.stage !== undefined && input.stage !== existing.stage
        ? STAGE_DEFAULT_PROBABILITY[input.stage]
        : undefined);

    const parsedCloseDate =
      input.expectedCloseDate !== undefined
        ? input.expectedCloseDate
          ? new Date(input.expectedCloseDate)
          : null
        : undefined;

    if (parsedCloseDate && Number.isNaN(parsedCloseDate.getTime())) {
      throw new BusinessRuleViolationException('Invalid expectedCloseDate provided.');
    }

    const updated = await this.opportunityRepository.update(id, {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() || null } : {}),
      ...(input.stage !== undefined ? { stage: input.stage } : {}),
      ...(input.amount !== undefined ? { amount: input.amount } : {}),
      ...(input.currency !== undefined ? { currency: input.currency.trim().toUpperCase() } : {}),
      ...(probability !== undefined ? { probability } : {}),
      ...(parsedCloseDate !== undefined ? { expectedCloseDate: parsedCloseDate } : {}),
      ...(closedAt !== undefined ? { closedAt } : {}),
      ...(input.lostReason !== undefined ? { lostReason: input.lostReason.trim() || null } : {}),
      ...(input.ownerEmployeeId !== undefined ? { ownerEmployeeId: input.ownerEmployeeId } : {}),
    });

    await this.auditService.record({
      actorUserId: actor.id,
      action: 'OPPORTUNITY_UPDATED',
      entityType: 'Opportunity',
      entityId: updated.id,
      previousData: { stage: existing.stage, amount: existing.amount },
      newData: { stage: updated.stage, amount: updated.amount },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }

  private async assertActorCanAccessOpportunity(
    actor: AuthenticatedUser,
    opportunity: OpportunityEntity,
  ): Promise<void> {
    if (actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL)) {
      return;
    }

    const employeeId = await this.opportunityRepository.findEmployeeIdByUserId(actor.id);
    if (!employeeId) {
      throw new ForbiddenResourceException('You do not have access to this opportunity.');
    }

    if (opportunity.ownerEmployeeId === employeeId) {
      return;
    }

    const isAssigned = await this.opportunityRepository.isCustomerAssignedToEmployee(
      opportunity.customerId,
      employeeId,
    );
    if (!isAssigned) {
      throw new ForbiddenResourceException('You do not have access to this opportunity.');
    }
  }
}
