import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type { OpportunityItem, OpportunityStage } from '../types/crm.types';
import { apiRequest } from './http-client';

export interface ListOpportunitiesParams {
  page?: number;
  limit?: number;
  search?: string;
  stage?: OpportunityStage | '';
  customerId?: string;
}

export const salesService = {
  listOpportunities(
    params: ListOpportunitiesParams = {},
  ): Promise<ApiSuccessResponse<OpportunityItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.stage) query.set('stage', params.stage);
    if (params.customerId) query.set('customerId', params.customerId);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<OpportunityItem[], PaginationMeta>(`/opportunities${suffix}`);
  },

  async createOpportunity(payload: {
    customerId: string;
    title: string;
    description?: string;
    stage?: OpportunityStage;
    amount?: number;
    currency?: string;
    expectedCloseDate?: string;
  }): Promise<OpportunityItem> {
    const res = await apiRequest<OpportunityItem>('/opportunities', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async updateOpportunity(
    id: string,
    payload: {
      title?: string;
      description?: string;
      stage?: OpportunityStage;
      amount?: number;
      expectedCloseDate?: string;
      lostReason?: string;
    },
  ): Promise<OpportunityItem> {
    const res = await apiRequest<OpportunityItem>(`/opportunities/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },
};
