import type { SettingValue, SystemSettingItem } from '../types/admin.types';
import { apiRequest } from './http-client';

export const settingsService = {
  async listSettings(): Promise<SystemSettingItem[]> {
    const res = await apiRequest<SystemSettingItem[]>('/settings');
    return res.data;
  },

  async getPublicSettings(): Promise<Record<string, SettingValue>> {
    const res = await apiRequest<Record<string, SettingValue>>('/settings/public', {
      skipAuthRetry: true,
    });
    return res.data;
  },

  async updateSetting(
    key: string,
    payload: { value?: SettingValue; description?: string; isPublic?: boolean },
  ): Promise<SystemSettingItem> {
    const res = await apiRequest<SystemSettingItem>(`/settings/${key}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },
};
