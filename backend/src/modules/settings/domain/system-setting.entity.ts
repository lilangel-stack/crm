export type SettingValue = string | number | boolean | Record<string, unknown> | unknown[];

export interface SystemSettingEntity {
  id: string;
  key: string;
  value: SettingValue;
  category: string;
  description: string | null;
  isPublic: boolean;
  updatedByUserId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateSystemSettingInput {
  value?: SettingValue;
  description?: string | null;
  isPublic?: boolean;
  updatedByUserId: string;
}
