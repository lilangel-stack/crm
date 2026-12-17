import type {
  CreateEmployeePayload,
  EmployeeItem,
  EmployeeStatus,
  UpdateEmployeePayload,
} from '../types/admin.types';
import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import { apiRequest } from './http-client';

export interface ListEmployeesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmployeeStatus | '';
}

export const employeesService = {
  listEmployees(
    params: ListEmployeesParams = {},
  ): Promise<ApiSuccessResponse<EmployeeItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status) query.set('status', params.status);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<EmployeeItem[], PaginationMeta>(`/employees${suffix}`);
  },

  async createEmployee(payload: CreateEmployeePayload): Promise<EmployeeItem> {
    const res = await apiRequest<EmployeeItem>('/employees', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async updateEmployee(id: string, payload: UpdateEmployeePayload): Promise<EmployeeItem> {
    const res = await apiRequest<EmployeeItem>(`/employees/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },
};
