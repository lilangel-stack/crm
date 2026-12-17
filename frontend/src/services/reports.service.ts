import type {
  AdminDashboardData,
  ClientDashboardData,
  EmployeeDashboardData,
  ReportsOverviewData,
} from '../types/insights.types';
import { apiRequest } from './http-client';

export const reportsService = {
  async getAdminDashboard(): Promise<AdminDashboardData> {
    const res = await apiRequest<AdminDashboardData>('/dashboards/admin');
    return res.data;
  },

  async getEmployeeDashboard(): Promise<EmployeeDashboardData> {
    const res = await apiRequest<EmployeeDashboardData>('/dashboards/employee');
    return res.data;
  },

  async getClientDashboard(): Promise<ClientDashboardData> {
    const res = await apiRequest<ClientDashboardData>('/dashboards/client');
    return res.data;
  },

  async getReportsOverview(): Promise<ReportsOverviewData> {
    const res = await apiRequest<ReportsOverviewData>('/reports/overview');
    return res.data;
  },
};
