import type {
  AdminDashboardData,
  ClientDashboardData,
  EmployeeDashboardData,
  ReportsOverviewData,
} from './reports.types';

export const REPORTS_REPOSITORY = Symbol('REPORTS_REPOSITORY');

export interface ReportsRepository {
  findEmployeeIdByUserId(userId: string): Promise<string | null>;
  getAdminDashboard(): Promise<AdminDashboardData>;
  getEmployeeDashboard(userId: string, employeeId: string | null): Promise<EmployeeDashboardData>;
  getClientDashboard(userId: string): Promise<ClientDashboardData>;
  getReportsOverview(employeeId: string | null): Promise<ReportsOverviewData>;
}
