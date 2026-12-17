import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  CreateOpportunityPersistence,
  ListOpportunitiesFilter,
  OpportunityEntity,
  UpdateOpportunityPersistence,
} from '../domain/opportunity.entity';
import type { OpportunityRepository } from '../domain/opportunity.repository';

const opportunityInclude = {
  customer: {
    select: {
      companyName: true,
      firstName: true,
      lastName: true,
    },
  },
  ownerEmployee: {
    select: {
      employeeCode: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  },
} satisfies Prisma.OpportunityInclude;

type PrismaOpportunityRow = Prisma.OpportunityGetPayload<{ include: typeof opportunityInclude }>;

function mapOpportunity(row: PrismaOpportunityRow): OpportunityEntity {
  return {
    id: row.id,
    customerId: row.customerId,
    customerName:
      row.customer.companyName ?? `${row.customer.firstName} ${row.customer.lastName}`,
    ownerEmployeeId: row.ownerEmployeeId,
    ownerEmployeeCode: row.ownerEmployee.employeeCode,
    ownerEmployeeName: `${row.ownerEmployee.user.firstName} ${row.ownerEmployee.user.lastName}`,
    title: row.title,
    description: row.description,
    stage: row.stage,
    amount: Number(row.amount),
    currency: row.currency,
    probability: row.probability,
    expectedCloseDate: row.expectedCloseDate,
    closedAt: row.closedAt,
    lostReason: row.lostReason,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaOpportunityRepository implements OpportunityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findEmployeeIdByUserId(userId: string): Promise<string | null> {
    const emp = await this.prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });
    return emp?.id ?? null;
  }

  async findPrimaryEmployeeIdForCustomer(customerId: string): Promise<string | null> {
    const assignment = await this.prisma.customerAssignment.findFirst({
      where: { customerId, unassignedAt: null },
      orderBy: [{ isPrimary: 'desc' }, { assignedAt: 'asc' }],
      select: { employeeId: true },
    });
    return assignment?.employeeId ?? null;
  }

  async isCustomerAssignedToEmployee(customerId: string, employeeId: string): Promise<boolean> {
    const count = await this.prisma.customerAssignment.count({
      where: { customerId, employeeId, unassignedAt: null },
    });
    return count > 0;
  }

  async customerExists(customerId: string): Promise<boolean> {
    const count = await this.prisma.customer.count({
      where: { id: customerId, deletedAt: null },
    });
    return count > 0;
  }

  async employeeExists(employeeId: string): Promise<boolean> {
    const count = await this.prisma.employee.count({ where: { id: employeeId } });
    return count > 0;
  }

  async getDefaultCurrency(): Promise<string> {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key: 'default_currency' },
      select: { value: true },
    });
    return typeof setting?.value === 'string' && /^[A-Z]{3}$/.test(setting.value)
      ? setting.value
      : 'USD';
  }

  async findPaginated(
    filter: ListOpportunitiesFilter,
  ): Promise<{ items: OpportunityEntity[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.OpportunityWhereInput = {
      customer: { deletedAt: null },
      ...(filter.stage ? { stage: filter.stage } : {}),
      ...(filter.customerId ? { customerId: filter.customerId } : {}),
      ...(filter.scopedEmployeeId
        ? {
            OR: [
              { ownerEmployeeId: filter.scopedEmployeeId },
              {
                customer: {
                  assignments: {
                    some: { employeeId: filter.scopedEmployeeId, unassignedAt: null },
                  },
                },
              },
            ],
          }
        : {}),
      ...(search
        ? {
            AND: [
              {
                OR: [
                  { title: { contains: search, mode: 'insensitive' } },
                  { customer: { companyName: { contains: search, mode: 'insensitive' } } },
                  { customer: { firstName: { contains: search, mode: 'insensitive' } } },
                ],
              },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.opportunity.findMany({
        where,
        include: opportunityInclude,
        orderBy: { updatedAt: 'desc' },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.opportunity.count({ where }),
    ]);

    return { items: rows.map(mapOpportunity), total };
  }

  async findById(id: string): Promise<OpportunityEntity | null> {
    const row = await this.prisma.opportunity.findFirst({
      where: { id, customer: { deletedAt: null } },
      include: opportunityInclude,
    });
    return row ? mapOpportunity(row) : null;
  }

  async create(input: CreateOpportunityPersistence): Promise<OpportunityEntity> {
    const created = await this.prisma.opportunity.create({
      data: {
        customerId: input.customerId,
        ownerEmployeeId: input.ownerEmployeeId,
        title: input.title,
        description: input.description ?? null,
        stage: input.stage,
        amount: input.amount,
        currency: input.currency,
        probability: input.probability,
        expectedCloseDate: input.expectedCloseDate ?? null,
        closedAt: input.closedAt ?? null,
        lostReason: input.lostReason ?? null,
      },
      include: opportunityInclude,
    });
    return mapOpportunity(created);
  }

  async update(id: string, input: UpdateOpportunityPersistence): Promise<OpportunityEntity> {
    const updated = await this.prisma.opportunity.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.stage !== undefined ? { stage: input.stage } : {}),
        ...(input.amount !== undefined ? { amount: input.amount } : {}),
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
        ...(input.probability !== undefined ? { probability: input.probability } : {}),
        ...(input.expectedCloseDate !== undefined
          ? { expectedCloseDate: input.expectedCloseDate }
          : {}),
        ...(input.closedAt !== undefined ? { closedAt: input.closedAt } : {}),
        ...(input.lostReason !== undefined ? { lostReason: input.lostReason } : {}),
        ...(input.ownerEmployeeId !== undefined ? { ownerEmployeeId: input.ownerEmployeeId } : {}),
      },
      include: opportunityInclude,
    });
    return mapOpportunity(updated);
  }
}
