import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exception';
import { AuditService } from '../../audit/application/audit.service';
import type { SettingValue, SystemSettingEntity } from '../domain/system-setting.entity';
import { SETTINGS_REPOSITORY, type SettingsRepository } from '../domain/settings.repository';

export interface SettingActionMeta {
  actorUserId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class SettingsService {
  constructor(
    @Inject(SETTINGS_REPOSITORY)
    private readonly settingsRepository: SettingsRepository,
    private readonly auditService: AuditService,
  ) {}

  listAll(): Promise<SystemSettingEntity[]> {
    return this.settingsRepository.findAll();
  }

  async listPublic(): Promise<Record<string, SettingValue>> {
    const entries = await this.settingsRepository.findPublic();
    const map: Record<string, SettingValue> = {};
    for (const entry of entries) {
      map[entry.key] = entry.value;
    }
    return map;
  }

  async updateByKey(
    key: string,
    input: { value?: SettingValue; description?: string; isPublic?: boolean },
    meta: SettingActionMeta,
  ): Promise<SystemSettingEntity> {
    const existing = await this.settingsRepository.findByKey(key);
    if (!existing) {
      throw new EntityNotFoundException('SystemSetting', key);
    }

    if (
      key === 'self_registration_enabled' &&
      input.value !== undefined &&
      typeof input.value !== 'boolean'
    ) {
      throw new BusinessRuleViolationException(
        'Setting "self_registration_enabled" must be a boolean value.',
      );
    }

    if (
      key === 'default_currency' &&
      input.value !== undefined &&
      (typeof input.value !== 'string' || !/^[A-Z]{3}$/.test(input.value))
    ) {
      throw new BusinessRuleViolationException(
        'Setting "default_currency" must be a 3-letter ISO currency code (e.g. USD, EUR, COP).',
      );
    }

    const updated = await this.settingsRepository.updateByKey(key, {
      value: input.value,
      description: input.description,
      isPublic: input.isPublic,
      updatedByUserId: meta.actorUserId,
    });

    await this.auditService.record({
      actorUserId: meta.actorUserId,
      action: 'SETTING_UPDATED',
      entityType: 'SystemSetting',
      entityId: updated.id,
      previousData: {
        key: existing.key,
        value: existing.value,
        isPublic: existing.isPublic,
      },
      newData: {
        key: updated.key,
        value: updated.value,
        isPublic: updated.isPublic,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return updated;
  }
}
