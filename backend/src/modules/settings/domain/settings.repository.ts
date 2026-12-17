import type { SystemSettingEntity, UpdateSystemSettingInput } from './system-setting.entity';

export const SETTINGS_REPOSITORY = Symbol('SETTINGS_REPOSITORY');

export interface SettingsRepository {
  findAll(): Promise<SystemSettingEntity[]>;
  findPublic(): Promise<SystemSettingEntity[]>;
  findByKey(key: string): Promise<SystemSettingEntity | null>;
  updateByKey(key: string, input: UpdateSystemSettingInput): Promise<SystemSettingEntity>;
}
