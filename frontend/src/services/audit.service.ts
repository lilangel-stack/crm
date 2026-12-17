import type { ApiSuccessResponse, PaginationMeta } from '../types/api.types';
import type { AuditLogItem } from '../types/insights.types';
import { apiRequest } from './http-client';

export const auditService = {
  listAuditLogs(
    params: {
      page?: number;
      limit?: number;
      action?: string;
      entityType?: string;
    } = {},
  ): Promise<ApiSuccessResponse<AuditLogItem[], PaginationMeta>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.action?.trim()) query.set('action', params.action.trim());
    if (params.entityType?.trim()) query.set('entityType', params.entityType.trim());
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<AuditLogItem[], PaginationMeta>(`/audit-logs${suffix}`);
  },
};
