import { env } from '../config/env';
import type { ApiErrorResponse, ApiSuccessResponse } from '../types/api.types';

export class ApiClientError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errorCode: string,
    message: string,
    public readonly details?: string[] | Record<string, unknown>,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

type TokenProvider = () => string | null;
type RefreshHandler = () => Promise<string | null>;

let accessTokenProvider: TokenProvider = () => null;
let unauthorizedRefreshHandler: RefreshHandler | null = null;
let pendingRefreshPromise: Promise<string | null> | null = null;

export function registerAccessTokenProvider(provider: TokenProvider): void {
  accessTokenProvider = provider;
}

export function registerUnauthorizedRefreshHandler(handler: RefreshHandler | null): void {
  unauthorizedRefreshHandler = handler;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  skipAuthRetry?: boolean;
}

function isApiErrorBody(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'statusCode' in value &&
    'errorCode' in value &&
    'message' in value
  );
}

async function executeFetch(
  url: string,
  options: RequestOptions,
  overrideToken?: string | null,
): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const token = overrideToken !== undefined ? overrideToken : accessTokenProvider();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(url, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });
}

async function runSingleFlightRefresh(): Promise<string | null> {
  if (!unauthorizedRefreshHandler) {
    return null;
  }
  if (!pendingRefreshPromise) {
    pendingRefreshPromise = unauthorizedRefreshHandler().finally(() => {
      pendingRefreshPromise = null;
    });
  }
  return pendingRefreshPromise;
}

export async function apiRequest<T, M = undefined>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiSuccessResponse<T, M>> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${env.apiBaseUrl}${normalizedPath}`;

  let response = await executeFetch(url, options);

  if (response.status === 401 && !options.skipAuthRetry && unauthorizedRefreshHandler) {
    const freshToken = await runSingleFlightRefresh();
    if (freshToken) {
      response = await executeFetch(url, { ...options, skipAuthRetry: true }, freshToken);
    }
  }

  if (response.status === 204) {
    return { data: undefined as T };
  }

  const contentType = response.headers.get('content-type') ?? '';
  const payload: unknown = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (isApiErrorBody(payload)) {
      throw new ApiClientError(
        payload.statusCode,
        payload.errorCode,
        payload.message,
        payload.details,
        payload.requestId,
      );
    }

    throw new ApiClientError(
      response.status,
      'HTTP_ERROR',
      `La solicitud falló con estado HTTP ${response.status}.`,
    );
  }

  return payload as ApiSuccessResponse<T, M>;
}
