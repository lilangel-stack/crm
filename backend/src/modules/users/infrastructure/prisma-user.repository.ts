import { Injectable } from '@nestjs/common';
import { type Prisma, UserStatus } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  CreateUserPersistenceInput,
  ListUsersFilter,
  UpdateUserPersistenceInput,
  UserEntity,
} from '../domain/user.entity';
import type { UserRepository } from '../domain/user.repository';

const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  userRoles: {
    select: {
      role: {
        select: { code: true },
      },
    },
  },
  employeeProfile: {
    select: { id: true },
  },
} satisfies Prisma.UserSelect;

type SelectedUser = Prisma.UserGetPayload<{ select: typeof userSelect }>;

function mapUser(row: SelectedUser): UserEntity {
  return {
    id: row.id,
    email: row.email,
    firstName: row.firstName,
    lastName: row.lastName,
    phone: row.phone,
    status: row.status,
    roles: row.userRoles.map((ur) => ur.role.code).sort(),
    hasEmployeeProfile: Boolean(row.employeeProfile),
    lastLoginAt: row.lastLoginAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPaginated(filter: ListUsersFilter): Promise<{ items: UserEntity[]; total: number }> {
    const search = filter.search?.trim();
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.roleCode
        ? {
            userRoles: {
              some: {
                role: { code: filter.roleCode },
              },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: userSelect,
        orderBy: { createdAt: 'desc' },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items: rows.map(mapUser),
      total,
    };
  }

  async findById(id: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: userSelect,
    });
    return row ? mapUser(row) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
      select: userSelect,
    });
    return row ? mapUser(row) : null;
  }

  findRolesByCodes(codes: string[]): Promise<Array<{ id: string; code: string }>> {
    if (codes.length === 0) {
      return Promise.resolve([]);
    }
    return this.prisma.role.findMany({
      where: { code: { in: codes } },
      select: { id: true, code: true },
    });
  }

  async create(input: CreateUserPersistenceInput): Promise<UserEntity> {
    const created = await this.prisma.user.create({
      data: {
        email: input.email,
        passwordHash: input.passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        status: input.status,
        userRoles: {
          create: input.roleIds.map((roleId) => ({
            roleId,
            assignedById: input.assignedById,
          })),
        },
      },
      select: userSelect,
    });
    return mapUser(created);
  }

  async update(id: string, input: UpdateUserPersistenceInput): Promise<UserEntity> {
    const updated = await this.prisma.$transaction(async (tx) => {
      if (input.roleIds !== undefined) {
        await tx.userRole.deleteMany({ where: { userId: id } });
        if (input.roleIds.length > 0) {
          await tx.userRole.createMany({
            data: input.roleIds.map((roleId) => ({
              userId: id,
              roleId,
              assignedById: input.assignedById ?? null,
            })),
            skipDuplicates: true,
          });
        }
      }

      if (input.revokeSessions) {
        await tx.refreshToken.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return tx.user.update({
        where: { id },
        data: {
          ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
          ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
        select: userSelect,
      });
    });

    return mapUser(updated);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          status: UserStatus.INACTIVE,
          deletedAt: new Date(),
        },
      });

      await tx.refreshToken.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });
  }
}
