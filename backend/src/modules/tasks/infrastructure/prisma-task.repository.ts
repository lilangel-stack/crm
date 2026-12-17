import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  CreateTaskPersistence,
  ListTasksFilter,
  TaskEntity,
  UpdateTaskPersistence,
} from '../domain/task.entity';
import type { TaskRepository } from '../domain/task.repository';

const taskInclude = {
  assignedTo: {
    select: { firstName: true, lastName: true },
  },
  customer: {
    select: { companyName: true, firstName: true, lastName: true },
  },
  opportunity: {
    select: { title: true },
  },
} satisfies Prisma.TaskInclude;

type PrismaTaskRow = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;

function mapTask(row: PrismaTaskRow): TaskEntity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.dueDate,
    completedAt: row.completedAt,
    assignedToUserId: row.assignedToUserId,
    assignedToName: `${row.assignedTo.firstName} ${row.assignedTo.lastName}`,
    createdByUserId: row.createdByUserId,
    customerId: row.customerId,
    customerName: row.customer
      ? (row.customer.companyName ?? `${row.customer.firstName} ${row.customer.lastName}`)
      : null,
    opportunityId: row.opportunityId,
    opportunityTitle: row.opportunity?.title ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findEmployeeIdByUserId(userId: string): Promise<string | null> {
    const emp = await this.prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });
    return emp?.id ?? null;
  }

  async isCustomerAssignedToEmployee(customerId: string, employeeId: string): Promise<boolean> {
    const count = await this.prisma.customerAssignment.count({
      where: { customerId, employeeId, unassignedAt: null },
    });
    return count > 0;
  }

  async userExists(userId: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { id: userId, deletedAt: null } });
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

  async findPaginated(filter: ListTasksFilter): Promise<{ items: TaskEntity[]; total: number }> {
    const search = filter.search?.trim();
    const andFilters: Prisma.TaskWhereInput[] = [];

    if (filter.status) andFilters.push({ status: filter.status });
    if (filter.priority) andFilters.push({ priority: filter.priority });
    if (filter.customerId) andFilters.push({ customerId: filter.customerId });

    if (filter.clientOnlyUserId) {
      andFilters.push({ assignedToUserId: filter.clientOnlyUserId });
    } else if (filter.scopedUserId) {
      const scopeOr: Prisma.TaskWhereInput[] = [
        { assignedToUserId: filter.scopedUserId },
        { createdByUserId: filter.scopedUserId },
      ];
      if (filter.scopedEmployeeId) {
        scopeOr.push({
          customer: {
            assignments: {
              some: { employeeId: filter.scopedEmployeeId, unassignedAt: null },
            },
          },
        });
      }
      andFilters.push({ OR: scopeOr });
    }

    if (search) {
      andFilters.push({
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    const where: Prisma.TaskWhereInput = andFilters.length > 0 ? { AND: andFilters } : {};

    const [rows, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: taskInclude,
        orderBy: [{ status: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return { items: rows.map(mapTask), total };
  }

  async findById(id: string): Promise<TaskEntity | null> {
    const row = await this.prisma.task.findUnique({
      where: { id },
      include: taskInclude,
    });
    return row ? mapTask(row) : null;
  }

  async create(input: CreateTaskPersistence): Promise<TaskEntity> {
    const created = await this.prisma.task.create({
      data: {
        title: input.title,
        description: input.description ?? null,
        status: input.status,
        priority: input.priority,
        dueDate: input.dueDate ?? null,
        completedAt: input.completedAt ?? null,
        assignedToUserId: input.assignedToUserId,
        createdByUserId: input.createdByUserId,
        customerId: input.customerId ?? null,
        opportunityId: input.opportunityId ?? null,
      },
      include: taskInclude,
    });
    return mapTask(created);
  }

  async update(id: string, input: UpdateTaskPersistence): Promise<TaskEntity> {
    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.priority !== undefined ? { priority: input.priority } : {}),
        ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
        ...(input.completedAt !== undefined ? { completedAt: input.completedAt } : {}),
        ...(input.assignedToUserId !== undefined
          ? { assignedToUserId: input.assignedToUserId }
          : {}),
      },
      include: taskInclude,
    });
    return mapTask(updated);
  }
}
