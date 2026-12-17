import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type { NotificationItem } from '../types/insights.types';
import { apiRequest } from './http-client';

export const notificationsService = {
  listNotifications(
    params: {
      page?: number;
      limit?: number;
      unreadOnly?: boolean;
    } = {},
  ): Promise<ApiSuccessResponse<NotificationItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.unreadOnly) query.set('unreadOnly', 'true');
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<NotificationItem[], PaginationMeta>(`/notifications${suffix}`);
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiRequest<{ unreadCount: number }>('/notifications/unread-count');
    return res.data.unreadCount;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const res = await apiRequest<NotificationItem>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
    return res.data;
  },

  async markAllAsRead(): Promise<number> {
    const res = await apiRequest<{ updatedCount: number }>('/notifications/read-all', {
      method: 'PATCH',
    });
    return res.data.updatedCount;
  },
};
