import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  ActivityEntity,
  CreateActivityPersistence,
  ListActivitiesFilter,
} from '../domain/activity.entity';
import type { ActivityRepository } from '../domain/activity.repository';

const activityInclude = {
  customer: {
    select: { companyName: true, firstName: true, lastName: true },
  },
  opportunity: {
    select: { title: true },
  },
  performedBy: {
    select: { firstName: true, lastName: true },
  },
} satisfies Prisma.ActivityInclude;

type PrismaActivityRow = Prisma.ActivityGetPayload<{ include: typeof activityInclude }>;

function mapActivity(row: PrismaActivityRow): ActivityEntity {
  return {
    id: row.id,
    type: row.type,
    subject: row.subject,
    description: row.description,
    occurredAt: row.occurredAt,
    customerId: row.customerId,
    customerName: row.customer.companyName ?? `${row.customer.firstName} ${row.customer.lastName}`,
    opportunityId: row.opportunityId,
    opportunityTitle: row.opportunity?.title ?? null,
    performedByUserId: row.performedByUserId,
    performedByName: `${row.performedBy.firstName} ${row.performedBy.lastName}`,
    isVisibleToClient: row.isVisibleToClient,
    createdAt: row.createdAt,
  };
}

@Injectable()
export class PrismaActivityRepository implements ActivityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findEmployeeIdByUserId(userId: string): Promise<string | null> {
    const emp = await this.prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });
    return emp?.id ?? null;
  }

  async findCustomerIdByUserId(userId: string): Promise<string | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { userId, deletedAt: null },
      select: { id: true },
    });
    return customer?.id ?? null;
  }

  async isCustomerAssignedToEmployee(customerId: string, employeeId: string): Promise<boolean> {
    const count = await this.prisma.customerAssignment.count({
      where: { customerId, employeeId, unassignedAt: null },
    });
    return count > 0;
  }

  async customerExists(customerId: string): Promise<boolean> {
    const count = await this.prisma.customer.count({ where: { id: customerId, deletedAt: null } });
    return count > 0;
  }

  async opportunityExists(opportunityId: string): Promise<boolean> {
    const count = await this.prisma.opportunity.count({ where: { id: opportunityId } });
    return count > 0;
  }

  async findPaginated(
    filter: ListActivitiesFilter,
  ): Promise<{ items: ActivityEntity[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.ActivityWhereInput = {
      customer: { deletedAt: null },
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.opportunityId ? { opportunityId: filter.opportunityId } : {}),
      ...(filter.clientPortalCustomerId
        ? { customerId: filter.clientPortalCustomerId }
        : filter.customerId
          ? { customerId: filter.customerId }
          : {}),
      ...(filter.onlyClientVisible ? { isVisibleToClient: true } : {}),
      ...(filter.scopedEmployeeId
        ? {
            customer: {
              deletedAt: null,
              assignments: {
                some: { employeeId: filter.scopedEmployeeId, unassignedAt: null },
              },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { subject: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.activity.findMany({
        where,
        include: activityInclude,
        orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.activity.count({ where }),
    ]);

    return { items: rows.map(mapActivity), total };
  }

  async create(input: CreateActivityPersistence): Promise<ActivityEntity> {
    const created = await this.prisma.activity.create({
      data: {
        type: input.type,
        subject: input.subject,
        description: input.description ?? null,
        occurredAt: input.occurredAt,
        customerId: input.customerId,
        opportunityId: input.opportunityId ?? null,
        performedByUserId: input.performedByUserId,
        isVisibleToClient: input.isVisibleToClient,
      },
      include: activityInclude,
    });
    return mapActivity(created);
  }
}
