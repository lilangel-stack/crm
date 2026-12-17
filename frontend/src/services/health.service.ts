import type { HealthStatus } from '../types/api.types';
import { apiRequest } from './http-client';

export const healthService = {
  async getHealth(signal?: AbortSignal): Promise<HealthStatus> {
    const response = await apiRequest<HealthStatus>('/health', { signal });
    return response.data;
  },
};
