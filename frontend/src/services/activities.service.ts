import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type { ActivityItem, ActivityType } from '../types/crm.types';
import { apiRequest } from './http-client';

export interface ListActivitiesParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: ActivityType | '';
  customerId?: string;
}

export const activitiesService = {
  listActivities(
    params: ListActivitiesParams = {},
  ): Promise<ApiSuccessResponse<ActivityItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.type) query.set('type', params.type);
    if (params.customerId) query.set('customerId', params.customerId);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<ActivityItem[], PaginationMeta>(`/activities${suffix}`);
  },

  async createActivity(payload: {
    type: ActivityType;
    subject: string;
    description?: string;
    customerId: string;
    isVisibleToClient?: boolean;
  }): Promise<ActivityItem> {
    const res = await apiRequest<ActivityItem>('/activities', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },
};
