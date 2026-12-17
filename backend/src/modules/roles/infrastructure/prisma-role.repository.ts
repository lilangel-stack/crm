import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type { CreateRoleInput, RoleEntity, UpdateRoleInput } from '../domain/role.entity';
import type { RoleRepository } from '../domain/role.repository';

const roleInclude = {
  rolePermissions: {
    select: {
      permission: {
        select: { code: true },
      },
    },
  },
  _count: {
    select: { userRoles: true },
  },
} satisfies Prisma.RoleInclude;

type PrismaRoleWithRelations = Prisma.RoleGetPayload<{ include: typeof roleInclude }>;

function mapRole(row: PrismaRoleWithRelations): RoleEntity {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    isSystem: row.isSystem,
    permissions: row.rolePermissions.map((rp) => rp.permission.code).sort(),
    usersCount: row._count.userRoles,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaRoleRepository implements RoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<RoleEntity[]> {
    const rows = await this.prisma.role.findMany({
      include: roleInclude,
      orderBy: [{ isSystem: 'desc' }, { code: 'asc' }],
    });
    return rows.map(mapRole);
  }

  async findById(id: string): Promise<RoleEntity | null> {
    const row = await this.prisma.role.findUnique({
      where: { id },
      include: roleInclude,
    });
    return row ? mapRole(row) : null;
  }

  async findByCode(code: string): Promise<RoleEntity | null> {
    const row = await this.prisma.role.findUnique({
      where: { code },
      include: roleInclude,
    });
    return row ? mapRole(row) : null;
  }

  async create(input: CreateRoleInput): Promise<RoleEntity> {
    const created = await this.prisma.role.create({
      data: {
        code: input.code,
        name: input.name,
        description: input.description ?? null,
        isSystem: false,
      },
      include: roleInclude,
    });
    return mapRole(created);
  }

  async update(id: string, input: UpdateRoleInput): Promise<RoleEntity> {
    const updated = await this.prisma.role.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
      },
      include: roleInclude,
    });
    return mapRole(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.role.delete({ where: { id } });
  }

  async replacePermissions(roleId: string, permissionIds: string[]): Promise<RoleEntity> {
    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId } });
      if (permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
          skipDuplicates: true,
        });
      }
      return tx.role.findUniqueOrThrow({
        where: { id: roleId },
        include: roleInclude,
      });
    });

    return mapRole(updated);
  }
}
