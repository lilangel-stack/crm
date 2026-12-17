import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type { TaskItem, TaskPriority, TaskStatus } from '../types/crm.types';
import { apiRequest } from './http-client';

export interface ListTasksParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
}

export const tasksService = {
  listTasks(params: ListTasksParams = {}): Promise<ApiSuccessResponse<TaskItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status) query.set('status', params.status);
    if (params.priority) query.set('priority', params.priority);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<TaskItem[], PaginationMeta>(`/tasks${suffix}`);
  },

  async createTask(payload: {
    title: string;
    description?: string;
    priority?: TaskPriority;
    dueDate?: string;
    customerId?: string;
  }): Promise<TaskItem> {
    const res = await apiRequest<TaskItem>('/tasks', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async updateTask(
    id: string,
    payload: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
    },
  ): Promise<TaskItem> {
    const res = await apiRequest<TaskItem>(`/tasks/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },
};
