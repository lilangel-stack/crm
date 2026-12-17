import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type {
  ClientPortalProfile,
  CreateCustomerPayload,
  CustomerItem,
  CustomerStatus,
  CustomerType,
  UpdateClientProfilePayload,
  UpdateCustomerPayload,
} from '../types/customer.types';
import { apiRequest } from './http-client';

export interface ListCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CustomerStatus | '';
  type?: CustomerType | '';
}

export const customersService = {
  listCustomers(
    params: ListCustomersParams = {},
  ): Promise<ApiSuccessResponse<CustomerItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status) query.set('status', params.status);
    if (params.type) query.set('type', params.type);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<CustomerItem[], PaginationMeta>(`/customers${suffix}`);
  },

  async createCustomer(payload: CreateCustomerPayload): Promise<CustomerItem> {
    const res = await apiRequest<CustomerItem>('/customers', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async updateCustomer(id: string, payload: UpdateCustomerPayload): Promise<CustomerItem> {
    const res = await apiRequest<CustomerItem>(`/customers/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },

  async deleteCustomer(id: string): Promise<void> {
    await apiRequest<void>(`/customers/${id}`, {
      method: 'DELETE',
    });
  },

  async assignEmployee(
    customerId: string,
    payload: { employeeId: string; isPrimary?: boolean },
  ): Promise<CustomerItem> {
    const res = await apiRequest<CustomerItem>(`/customers/${customerId}/assignments`, {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async unassignEmployee(customerId: string, assignmentId: string): Promise<CustomerItem> {
    const res = await apiRequest<CustomerItem>(
      `/customers/${customerId}/assignments/${assignmentId}`,
      {
        method: 'DELETE',
      },
    );
    return res.data;
  },

  async getClientProfile(): Promise<ClientPortalProfile> {
    const res = await apiRequest<ClientPortalProfile>('/client/profile');
    return res.data;
  },

  async updateClientProfile(payload: UpdateClientProfilePayload): Promise<ClientPortalProfile> {
    const res = await apiRequest<ClientPortalProfile>('/client/profile', {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },
};
