import { Injectable } from '@nestjs/common';
import { type Prisma, UserStatus } from '@prisma/client';
import { SYSTEM_ROLES } from '../../../common/constants/permissions.constant';
import { EntityNotFoundException } from '../../../common/exceptions/domain.exception';
import { PrismaService } from '../../../database/prisma.service';
import type {
  CreateEmployeeForExistingUserPersistence,
  CreateEmployeeWithNewUserPersistence,
  EmployeeEntity,
  ListEmployeesFilter,
  UpdateEmployeePersistence,
} from '../domain/employee.entity';
import type { EmployeeRepository } from '../domain/employee.repository';

const employeeInclude = {
  user: {
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      status: true,
      userRoles: {
        select: {
          role: { select: { code: true } },
        },
      },
    },
  },
} satisfies Prisma.EmployeeInclude;

type PrismaEmployeeRow = Prisma.EmployeeGetPayload<{ include: typeof employeeInclude }>;

function mapEmployee(row: PrismaEmployeeRow): EmployeeEntity {
  return {
    id: row.id,
    userId: row.userId,
    employeeCode: row.employeeCode,
    department: row.department,
    jobTitle: row.jobTitle,
    hireDate: row.hireDate,
    status: row.status,
    user: {
      id: row.user.id,
      email: row.user.email,
      firstName: row.user.firstName,
      lastName: row.user.lastName,
      phone: row.user.phone,
      status: row.user.status,
      roles: row.user.userRoles.map((ur) => ur.role.code).sort(),
    },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaEmployeeRepository implements EmployeeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPaginated(
    filter: ListEmployeesFilter,
  ): Promise<{ items: EmployeeEntity[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.EmployeeWhereInput = {
      user: { deletedAt: null },
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.department
        ? { department: { contains: filter.department.trim(), mode: 'insensitive' } }
        : {}),
      ...(search
        ? {
            OR: [
              { employeeCode: { contains: search, mode: 'insensitive' } },
              { department: { contains: search, mode: 'insensitive' } },
              { jobTitle: { contains: search, mode: 'insensitive' } },
              { user: { email: { contains: search, mode: 'insensitive' } } },
              { user: { firstName: { contains: search, mode: 'insensitive' } } },
              { user: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        include: employeeInclude,
        orderBy: { createdAt: 'desc' },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.employee.count({ where }),
    ]);

    return { items: rows.map(mapEmployee), total };
  }

  async findById(id: string): Promise<EmployeeEntity | null> {
    const row = await this.prisma.employee.findUnique({
      where: { id },
      include: employeeInclude,
    });
    return row ? mapEmployee(row) : null;
  }

  async findByUserId(userId: string): Promise<EmployeeEntity | null> {
    const row = await this.prisma.employee.findUnique({
      where: { userId },
      include: employeeInclude,
    });
    return row ? mapEmployee(row) : null;
  }

  async findByEmployeeCode(code: string): Promise<EmployeeEntity | null> {
    const row = await this.prisma.employee.findUnique({
      where: { employeeCode: code },
      include: employeeInclude,
    });
    return row ? mapEmployee(row) : null;
  }

  async userExistsByEmail(email: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { email, deletedAt: null } });
    return count > 0;
  }

  async userExistsById(userId: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { id: userId, deletedAt: null } });
    return count > 0;
  }

  async createWithNewUser(input: CreateEmployeeWithNewUserPersistence): Promise<EmployeeEntity> {
    const created = await this.prisma.$transaction(async (tx) => {
      const employeeRole = await tx.role.findUnique({
        where: { code: SYSTEM_ROLES.EMPLOYEE },
        select: { id: true },
      });
      if (!employeeRole) {
        throw new EntityNotFoundException('System Role', SYSTEM_ROLES.EMPLOYEE);
      }

      const user = await tx.user.create({
        data: {
          email: input.email,
          passwordHash: input.passwordHash,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone ?? null,
          status: UserStatus.ACTIVE,
          userRoles: {
            create: {
              roleId: employeeRole.id,
              assignedById: input.assignedById,
            },
          },
        },
        select: { id: true },
      });

      return tx.employee.create({
        data: {
          userId: user.id,
          employeeCode: input.employeeCode,
          department: input.department ?? null,
          jobTitle: input.jobTitle ?? null,
          hireDate: input.hireDate ?? null,
          status: input.status,
        },
        include: employeeInclude,
      });
    });

    return mapEmployee(created);
  }

  async createForExistingUser(
    input: CreateEmployeeForExistingUserPersistence,
  ): Promise<EmployeeEntity> {
    const created = await this.prisma.$transaction(async (tx) => {
      const employeeRole = await tx.role.findUnique({
        where: { code: SYSTEM_ROLES.EMPLOYEE },
        select: { id: true },
      });
      if (!employeeRole) {
        throw new EntityNotFoundException('System Role', SYSTEM_ROLES.EMPLOYEE);
      }

      await tx.userRole.upsert({
        where: {
          userId_roleId: {
            userId: input.userId,
            roleId: employeeRole.id,
          },
        },
        update: {},
        create: {
          userId: input.userId,
          roleId: employeeRole.id,
          assignedById: input.assignedById,
        },
      });

      return tx.employee.create({
        data: {
          userId: input.userId,
          employeeCode: input.employeeCode,
          department: input.department ?? null,
          jobTitle: input.jobTitle ?? null,
          hireDate: input.hireDate ?? null,
          status: input.status,
        },
        include: employeeInclude,
      });
    });

    return mapEmployee(created);
  }

  async update(id: string, input: UpdateEmployeePersistence): Promise<EmployeeEntity> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.employee.findUniqueOrThrow({
        where: { id },
        select: { userId: true },
      });

      if (
        input.firstName !== undefined ||
        input.lastName !== undefined ||
        input.phone !== undefined
      ) {
        await tx.user.update({
          where: { id: existing.userId },
          data: {
            ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
            ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
            ...(input.phone !== undefined ? { phone: input.phone } : {}),
          },
        });
      }

      return tx.employee.update({
        where: { id },
        data: {
          ...(input.department !== undefined ? { department: input.department } : {}),
          ...(input.jobTitle !== undefined ? { jobTitle: input.jobTitle } : {}),
          ...(input.hireDate !== undefined ? { hireDate: input.hireDate } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
        include: employeeInclude,
      });
    });

    return mapEmployee(updated);
  }
}
