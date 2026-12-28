import type { HealthStatus } from '../types/api.types';
import { apiRequest } from './http-client';

let lastWarmUpAt = 0;
const WARM_UP_COOLDOWN_MS = 60_000;

export const healthService = {
  async getHealth(signal?: AbortSignal): Promise<HealthStatus> {
    const response = await apiRequest<HealthStatus>('/health', { signal, skipAuthRetry: true });
    return response.data;
  },

  /**
   * Fires a lightweight, deduplicated health ping to wake cold cloud backends
   * and warm up the database connection pool while the user fills auth forms.
   */
  warmUpBackend(): void {
    const now = Date.now();
    if (now - lastWarmUpAt < WARM_UP_COOLDOWN_MS) {
      return;
    }
    lastWarmUpAt = now;
    void apiRequest<HealthStatus>('/health', { skipAuthRetry: true }).catch(() => undefined);
  },
};
