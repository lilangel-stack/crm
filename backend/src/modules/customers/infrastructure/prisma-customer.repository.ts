import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import {
  ConflictDomainException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exception';
import { PrismaService } from '../../../database/prisma.service';
import type {
  CreateCustomerPersistence,
  CustomerEntity,
  ListCustomersFilter,
  UpdateCustomerPersistence,
} from '../domain/customer.entity';
import type { CustomerRepository } from '../domain/customer.repository';

const customerInclude = {
  assignments: {
    where: { unassignedAt: null },
    orderBy: [{ isPrimary: 'desc' }, { assignedAt: 'asc' }],
    include: {
      employee: {
        select: {
          id: true,
          employeeCode: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.CustomerInclude;

type PrismaCustomerRow = Prisma.CustomerGetPayload<{ include: typeof customerInclude }>;

function mapCustomer(row: PrismaCustomerRow): CustomerEntity {
  return {
    id: row.id,
    userId: row.userId,
    type: row.type,
    companyName: row.companyName,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    phone: row.phone,
    taxId: row.taxId,
    address: row.address,
    status: row.status,
    source: row.source,
    notes: row.notes,
    createdById: row.createdById,
    activeAssignments: row.assignments.map((assignment) => ({
      id: assignment.id,
      employeeId: assignment.employee.id,
      employeeCode: assignment.employee.employeeCode,
      employeeName: `${assignment.employee.user.firstName} ${assignment.employee.user.lastName}`,
      employeeEmail: assignment.employee.user.email,
      isPrimary: assignment.isPrimary,
      assignedAt: assignment.assignedAt,
    })),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaCustomerRepository implements CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findEmployeeIdByUserId(userId: string): Promise<string | null> {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });
    return employee?.id ?? null;
  }

  async findUserIdByEmployeeId(employeeId: string): Promise<string | null> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { userId: true },
    });
    return employee?.userId ?? null;
  }

  async employeeExists(employeeId: string): Promise<boolean> {
    const count = await this.prisma.employee.count({ where: { id: employeeId } });
    return count > 0;
  }

  async userExists(userId: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { id: userId, deletedAt: null } });
    return count > 0;
  }

  async findPaginated(
    filter: ListCustomersFilter,
  ): Promise<{ items: CustomerEntity[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.CustomerWhereInput = {
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.assignedEmployeeId
        ? {
            assignments: {
              some: {
                employeeId: filter.assignedEmployeeId,
                unassignedAt: null,
              },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { companyName: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { taxId: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        include: customerInclude,
        orderBy: { createdAt: 'desc' },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return { items: rows.map(mapCustomer), total };
  }

  async findById(id: string): Promise<CustomerEntity | null> {
    const row = await this.prisma.customer.findFirst({
      where: { id, deletedAt: null },
      include: customerInclude,
    });
    return row ? mapCustomer(row) : null;
  }

  async findByUserId(userId: string): Promise<CustomerEntity | null> {
    const row = await this.prisma.customer.findFirst({
      where: { userId, deletedAt: null },
      include: customerInclude,
    });
    return row ? mapCustomer(row) : null;
  }

  async create(input: CreateCustomerPersistence): Promise<CustomerEntity> {
    const created = await this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          userId: input.userId ?? null,
          type: input.type,
          companyName: input.companyName ?? null,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone ?? null,
          taxId: input.taxId ?? null,
          address: input.address ?? null,
          status: input.status,
          source: input.source ?? null,
          notes: input.notes ?? null,
          createdById: input.createdById,
        },
        select: { id: true },
      });

      if (input.autoAssignEmployeeId) {
        await tx.customerAssignment.create({
          data: {
            customerId: customer.id,
            employeeId: input.autoAssignEmployeeId,
            isPrimary: true,
            assignedById: input.createdById,
          },
        });
      }

      return tx.customer.findUniqueOrThrow({
        where: { id: customer.id },
        include: customerInclude,
      });
    });

    return mapCustomer(created);
  }

  async update(id: string, input: UpdateCustomerPersistence): Promise<CustomerEntity> {
    const updated = await this.prisma.customer.update({
      where: { id },
      data: {
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.companyName !== undefined ? { companyName: input.companyName } : {}),
        ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
        ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.taxId !== undefined ? { taxId: input.taxId } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.source !== undefined ? { source: input.source } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
      include: customerInclude,
    });
    return mapCustomer(updated);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.customerAssignment.updateMany({
        where: { customerId: id, unassignedAt: null },
        data: { unassignedAt: new Date() },
      });

      await tx.customer.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    });
  }

  async assignEmployee(input: {
    customerId: string;
    employeeId: string;
    isPrimary: boolean;
    assignedById: string;
  }): Promise<CustomerEntity> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const existingActive = await tx.customerAssignment.findFirst({
        where: {
          customerId: input.customerId,
          employeeId: input.employeeId,
          unassignedAt: null,
        },
      });
      if (existingActive) {
        throw new ConflictDomainException(
          'This employee is already actively assigned to the customer.',
        );
      }

      if (input.isPrimary) {
        await tx.customerAssignment.updateMany({
          where: { customerId: input.customerId, unassignedAt: null, isPrimary: true },
          data: { isPrimary: false },
        });
      }

      await tx.customerAssignment.create({
        data: {
          customerId: input.customerId,
          employeeId: input.employeeId,
          isPrimary: input.isPrimary,
          assignedById: input.assignedById,
        },
      });

      return tx.customer.findUniqueOrThrow({
        where: { id: input.customerId },
        include: customerInclude,
      });
    });

    return mapCustomer(updated);
  }

  async unassignEmployee(customerId: string, assignmentId: string): Promise<CustomerEntity> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const assignment = await tx.customerAssignment.findFirst({
        where: { id: assignmentId, customerId, unassignedAt: null },
      });
      if (!assignment) {
        throw new EntityNotFoundException('CustomerAssignment', assignmentId);
      }

      await tx.customerAssignment.update({
        where: { id: assignmentId },
        data: { unassignedAt: new Date(), isPrimary: false },
      });

      return tx.customer.findUniqueOrThrow({
        where: { id: customerId },
        include: customerInclude,
      });
    });

    return mapCustomer(updated);
  }

  async updateClientProfile(
    userId: string,
    input: {
      firstName?: string;
      lastName?: string;
      phone?: string | null;
      companyName?: string | null;
      address?: string | null;
    },
  ): Promise<CustomerEntity | null> {
    return this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
          ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
        },
      });

      const customer = await tx.customer.findFirst({
        where: { userId, deletedAt: null },
        select: { id: true },
      });

      if (!customer) {
        return null;
      }

      const updated = await tx.customer.update({
        where: { id: customer.id },
        data: {
          ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
          ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.companyName !== undefined ? { companyName: input.companyName } : {}),
          ...(input.address !== undefined ? { address: input.address } : {}),
        },
        include: customerInclude,
      });

      return mapCustomer(updated);
    });
  }
}
