export interface ApiErrorResponse {
  statusCode: number;
  errorCode: string;
  message: string;
  details?: string[] | Record<string, unknown>;
  timestamp: string;
  path: string;
  requestId: string;
}

export interface ApiSuccessResponse<T, M = undefined> {
  data: T;
  meta?: M;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
