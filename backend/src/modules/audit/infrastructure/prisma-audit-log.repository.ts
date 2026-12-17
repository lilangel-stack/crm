import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  AuditLogEntity,
  CreateAuditLogInput,
  ListAuditLogsFilter,
} from '../domain/audit-log.entity';
import type { AuditLogRepository } from '../domain/audit-log.repository';

function toNullableJsonObject(value: Prisma.JsonValue | null): Record<string, unknown> | null {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

@Injectable()
export class PrismaAuditLogRepository implements AuditLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateAuditLogInput): Promise<AuditLogEntity> {
    const created = await this.prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        previousData: input.previousData
          ? (input.previousData as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        newData: input.newData ? (input.newData as Prisma.InputJsonValue) : Prisma.JsonNull,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      },
      include: {
        actor: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      id: created.id,
      actorUserId: created.actorUserId,
      actor: created.actor,
      action: created.action,
      entityType: created.entityType,
      entityId: created.entityId,
      previousData: toNullableJsonObject(created.previousData),
      newData: toNullableJsonObject(created.newData),
      ipAddress: created.ipAddress,
      userAgent: created.userAgent,
      createdAt: created.createdAt,
    };
  }

  async findPaginated(
    filter: ListAuditLogsFilter,
  ): Promise<{ items: AuditLogEntity[]; total: number }> {
    const where: Prisma.AuditLogWhereInput = {
      ...(filter.action ? { action: filter.action } : {}),
      ...(filter.entityType ? { entityType: filter.entityType } : {}),
      ...(filter.actorUserId ? { actorUserId: filter.actorUserId } : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        include: {
          actor: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        actorUserId: row.actorUserId,
        actor: row.actor,
        action: row.action,
        entityType: row.entityType,
        entityId: row.entityId,
        previousData: toNullableJsonObject(row.previousData),
        newData: toNullableJsonObject(row.newData),
        ipAddress: row.ipAddress,
        userAgent: row.userAgent,
        createdAt: row.createdAt,
      })),
      total,
    };
  }
}
