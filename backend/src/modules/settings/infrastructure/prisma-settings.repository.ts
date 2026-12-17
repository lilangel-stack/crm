import { Injectable } from '@nestjs/common';
import type { Prisma, SystemSetting } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  SettingValue,
  SystemSettingEntity,
  UpdateSystemSettingInput,
} from '../domain/system-setting.entity';
import type { SettingsRepository } from '../domain/settings.repository';

function mapSetting(row: SystemSetting): SystemSettingEntity {
  return {
    id: row.id,
    key: row.key,
    value: row.value as SettingValue,
    category: row.category,
    description: row.description,
    isPublic: row.isPublic,
    updatedByUserId: row.updatedByUserId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaSettingsRepository implements SettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<SystemSettingEntity[]> {
    const rows = await this.prisma.systemSetting.findMany({
      orderBy: [{ category: 'asc' }, { key: 'asc' }],
    });
    return rows.map(mapSetting);
  }

  async findPublic(): Promise<SystemSettingEntity[]> {
    const rows = await this.prisma.systemSetting.findMany({
      where: { isPublic: true },
      orderBy: [{ category: 'asc' }, { key: 'asc' }],
    });
    return rows.map(mapSetting);
  }

  async findByKey(key: string): Promise<SystemSettingEntity | null> {
    const row = await this.prisma.systemSetting.findUnique({ where: { key } });
    return row ? mapSetting(row) : null;
  }

  async updateByKey(key: string, input: UpdateSystemSettingInput): Promise<SystemSettingEntity> {
    const updated = await this.prisma.systemSetting.update({
      where: { key },
      data: {
        ...(input.value !== undefined ? { value: input.value as Prisma.InputJsonValue } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
        updatedByUserId: input.updatedByUserId,
      },
    });
    return mapSetting(updated);
  }
}
