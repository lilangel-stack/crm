import { Inject, Injectable } from '@nestjs/common';
import type { ActivityType } from '@prisma/client';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
  ForbiddenResourceException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { ActivityEntity } from '../domain/activity.entity';
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '../domain/activity.repository';

@Injectable()
export class ActivitiesService {
  constructor(
    @Inject(ACTIVITY_REPOSITORY)
    private readonly activityRepository: ActivityRepository,
  ) {}

  async list(
    actor: AuthenticatedUser,
    query: {
      page: number;
      limit: number;
      search?: string;
      type?: ActivityType;
      customerId?: string;
      opportunityId?: string;
    },
  ): Promise<ApiSuccessResponse<ActivityEntity[], PaginationMeta>> {
    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (hasGlobalScope) {
      const { items, total } = await this.activityRepository.findPaginated(query);
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    const hasAssignedScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ASSIGNED);
    if (hasAssignedScope) {
      const employeeId = await this.activityRepository.findEmployeeIdByUserId(actor.id);
      if (!employeeId) {
        return createPaginatedResponse([], 0, query.page, query.limit);
      }

      const { items, total } = await this.activityRepository.findPaginated({
        ...query,
        scopedEmployeeId: employeeId,
      });
      return createPaginatedResponse(items, total, query.page, query.limit);
    }

    // CLIENT scope: strictly own customer record + ONLY isVisibleToClient = true
    const ownCustomerId = await this.activityRepository.findCustomerIdByUserId(actor.id);
    if (!ownCustomerId) {
      return createPaginatedResponse([], 0, query.page, query.limit);
    }

    if (query.customerId && query.customerId !== ownCustomerId) {
      throw new ForbiddenResourceException('You can only view activities for your own account.');
    }

    const { items, total } = await this.activityRepository.findPaginated({
      page: query.page,
      limit: query.limit,
      search: query.search,
      type: query.type,
      clientPortalCustomerId: ownCustomerId,
      onlyClientVisible: true,
    });
    return createPaginatedResponse(items, total, query.page, query.limit);
  }

  async create(
    input: {
      type: ActivityType;
      subject: string;
      description?: string;
      occurredAt?: string;
      customerId: string;
      opportunityId?: string;
      isVisibleToClient?: boolean;
    },
    actor: AuthenticatedUser,
  ): Promise<ActivityEntity> {
    const customerExists = await this.activityRepository.customerExists(input.customerId);
    if (!customerExists) {
      throw new EntityNotFoundException('Customer', input.customerId);
    }

    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    if (!hasGlobalScope) {
      const employeeId = await this.activityRepository.findEmployeeIdByUserId(actor.id);
      const assigned = employeeId
        ? await this.activityRepository.isCustomerAssignedToEmployee(input.customerId, employeeId)
        : false;
      if (!assigned) {
        throw new ForbiddenResourceException(
          'You can only register activities for customers assigned to you.',
        );
      }
    }

    if (input.opportunityId) {
      const oppExists = await this.activityRepository.opportunityExists(input.opportunityId);
      if (!oppExists) {
        throw new EntityNotFoundException('Opportunity', input.opportunityId);
      }
    }

    const occurredAt = input.occurredAt ? new Date(input.occurredAt) : new Date();
    if (Number.isNaN(occurredAt.getTime())) {
      throw new BusinessRuleViolationException('Invalid occurredAt timestamp provided.');
    }

    return this.activityRepository.create({
      type: input.type,
      subject: input.subject.trim(),
      description: input.description?.trim() || null,
      occurredAt,
      customerId: input.customerId,
      opportunityId: input.opportunityId ?? null,
      performedByUserId: actor.id,
      isVisibleToClient: input.isVisibleToClient ?? false,
    });
  }
}
