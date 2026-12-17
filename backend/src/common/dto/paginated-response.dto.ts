import type { ApiSuccessResponse, PaginationMeta } from '../types/api-response.type';

export function createPaginatedResponse<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): ApiSuccessResponse<T[], PaginationMeta> {
  return {
    data: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
