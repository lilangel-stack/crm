import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type { NotificationItem } from '../types/insights.types';
import { apiRequest } from './http-client';

const UNREAD_PREFETCH_TTL_MS = 8_000;
let unreadCountCache: { promise: Promise<number>; expiresAt: number } | null = null;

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

  getUnreadCount(): Promise<number> {
    if (unreadCountCache && unreadCountCache.expiresAt > Date.now()) {
      const cached = unreadCountCache.promise;
      unreadCountCache = null;
      return cached;
    }
    return apiRequest<{ unreadCount: number }>('/notifications/unread-count').then(
      (res) => res.data.unreadCount,
    );
  },

  prefetchUnreadCount(): void {
    const promise = apiRequest<{ unreadCount: number }>('/notifications/unread-count').then(
      (res) => res.data.unreadCount,
    );
    promise.catch(() => {
      if (unreadCountCache?.promise === promise) unreadCountCache = null;
    });
    unreadCountCache = { promise, expiresAt: Date.now() + UNREAD_PREFETCH_TTL_MS };
  },

  clearUnreadCountCache(): void {
    unreadCountCache = null;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    unreadCountCache = null;
    const res = await apiRequest<NotificationItem>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
    return res.data;
  },

  async markAllAsRead(): Promise<number> {
    unreadCountCache = null;
    const res = await apiRequest<{ updatedCount: number }>('/notifications/read-all', {
      method: 'PATCH',
    });
    return res.data.updatedCount;
  },
};
