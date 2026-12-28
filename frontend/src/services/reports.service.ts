import type {
  AdminDashboardData,
  ClientDashboardData,
  EmployeeDashboardData,
  ReportsOverviewData,
} from '../types/insights.types';
import { apiRequest } from './http-client';

const PREFETCH_TTL_MS = 8_000;

interface CacheEntry<T> {
  promise: Promise<T>;
  expiresAt: number;
}

let adminDashboardCache: CacheEntry<AdminDashboardData> | null = null;
let employeeDashboardCache: CacheEntry<EmployeeDashboardData> | null = null;
let clientDashboardCache: CacheEntry<ClientDashboardData> | null = null;

function consumeOrFetch<T>(
  getCache: () => CacheEntry<T> | null,
  setCache: (entry: CacheEntry<T> | null) => void,
  fetcher: () => Promise<T>,
): Promise<T> {
  const existing = getCache();
  if (existing && existing.expiresAt > Date.now()) {
    // Consume once so subsequent manual visits fetch fresh live data
    setCache(null);
    return existing.promise;
  }
  return fetcher();
}

export const reportsService = {
  getAdminDashboard(): Promise<AdminDashboardData> {
    return consumeOrFetch(
      () => adminDashboardCache,
      (v) => {
        adminDashboardCache = v;
      },
      async () => {
        const res = await apiRequest<AdminDashboardData>('/dashboards/admin');
        return res.data;
      },
    );
  },

  getEmployeeDashboard(): Promise<EmployeeDashboardData> {
    return consumeOrFetch(
      () => employeeDashboardCache,
      (v) => {
        employeeDashboardCache = v;
      },
      async () => {
        const res = await apiRequest<EmployeeDashboardData>('/dashboards/employee');
        return res.data;
      },
    );
  },

  getClientDashboard(): Promise<ClientDashboardData> {
    return consumeOrFetch(
      () => clientDashboardCache,
      (v) => {
        clientDashboardCache = v;
      },
      async () => {
        const res = await apiRequest<ClientDashboardData>('/dashboards/client');
        return res.data;
      },
    );
  },

  prefetchDashboardForRoles(roles: string[]): void {
    const expiresAt = Date.now() + PREFETCH_TTL_MS;
    if (roles.includes('ADMIN')) {
      const promise = apiRequest<AdminDashboardData>('/dashboards/admin').then((r) => r.data);
      promise.catch(() => {
        if (adminDashboardCache?.promise === promise) adminDashboardCache = null;
      });
      adminDashboardCache = { promise, expiresAt };
      return;
    }
    if (roles.includes('EMPLOYEE')) {
      const promise = apiRequest<EmployeeDashboardData>('/dashboards/employee').then((r) => r.data);
      promise.catch(() => {
        if (employeeDashboardCache?.promise === promise) employeeDashboardCache = null;
      });
      employeeDashboardCache = { promise, expiresAt };
      return;
    }
    if (roles.includes('CLIENT')) {
      const promise = apiRequest<ClientDashboardData>('/dashboards/client').then((r) => r.data);
      promise.catch(() => {
        if (clientDashboardCache?.promise === promise) clientDashboardCache = null;
      });
      clientDashboardCache = { promise, expiresAt };
    }
  },

  clearDashboardPrefetchCache(): void {
    adminDashboardCache = null;
    employeeDashboardCache = null;
    clientDashboardCache = null;
  },

  async getReportsOverview(): Promise<ReportsOverviewData> {
    const res = await apiRequest<ReportsOverviewData>('/reports/overview');
    return res.data;
  },
};
