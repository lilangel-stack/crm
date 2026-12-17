import { useEffect, useState } from 'react';
import { healthService } from '../services/health.service';
import { ApiClientError } from '../services/http-client';
import type { HealthStatus } from '../types/api.types';

interface UseHealthStatusState {
  data: HealthStatus | null;
  loading: boolean;
  error: string | null;
}

export function useHealthStatus(): UseHealthStatusState {
  const [state, setState] = useState<UseHealthStatusState>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function fetchHealth(): Promise<void> {
      try {
        const result = await healthService.getHealth(controller.signal);
        setState({ data: result, loading: false, error: null });
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof ApiClientError
            ? err.message
            : 'No fue posible establecer conexión con el backend.';
        setState({ data: null, loading: false, error: message });
      }
    }

    void fetchHealth();

    return () => {
      controller.abort();
    };
  }, []);

  return state;
}
