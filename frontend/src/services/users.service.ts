import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserItem,
  UserStatus,
} from '../types/admin.types';
import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import { apiRequest } from './http-client';

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: UserStatus | '';
  roleCode?: string;
}

export const usersService = {
  listUsers(params: ListUsersParams = {}): Promise<ApiSuccessResponse<UserItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status) query.set('status', params.status);
    if (params.roleCode) query.set('roleCode', params.roleCode);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<UserItem[], PaginationMeta>(`/users${suffix}`);
  },

  async createUser(payload: CreateUserPayload): Promise<UserItem> {
    const res = await apiRequest<UserItem>('/users', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<UserItem> {
    const res = await apiRequest<UserItem>(`/users/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },

  async deleteUser(id: string): Promise<void> {
    await apiRequest<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};
