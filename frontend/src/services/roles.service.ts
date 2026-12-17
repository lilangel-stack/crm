import type { PermissionItem, RoleItem } from '../types/auth.types';
import { apiRequest } from './http-client';

export const rolesService = {
  async listRoles(): Promise<RoleItem[]> {
    const res = await apiRequest<RoleItem[]>('/roles');
    return res.data;
  },

  async listPermissions(): Promise<PermissionItem[]> {
    const res = await apiRequest<PermissionItem[]>('/permissions');
    return res.data;
  },

  async createRole(payload: {
    code: string;
    name: string;
    description?: string;
  }): Promise<RoleItem> {
    const res = await apiRequest<RoleItem>('/roles', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async updateRolePermissions(roleId: string, permissions: string[]): Promise<RoleItem> {
    const res = await apiRequest<RoleItem>(`/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: { permissions },
    });
    return res.data;
  },

  async deleteRole(roleId: string): Promise<void> {
    await apiRequest<void>(`/roles/${roleId}`, {
      method: 'DELETE',
    });
  },
};
