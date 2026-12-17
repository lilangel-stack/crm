import { Inject, Injectable } from '@nestjs/common';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { REPORTS_REPOSITORY, type ReportsRepository } from '../domain/reports.repository';
import type {
  AdminDashboardData,
  ClientDashboardData,
  EmployeeDashboardData,
  ReportsOverviewData,
} from '../domain/reports.types';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(REPORTS_REPOSITORY)
    private readonly reportsRepository: ReportsRepository,
  ) {}

  getAdminDashboard(): Promise<AdminDashboardData> {
    return this.reportsRepository.getAdminDashboard();
  }

  async getEmployeeDashboard(actor: AuthenticatedUser): Promise<EmployeeDashboardData> {
    const employeeId = await this.reportsRepository.findEmployeeIdByUserId(actor.id);
    return this.reportsRepository.getEmployeeDashboard(actor.id, employeeId);
  }

  getClientDashboard(actor: AuthenticatedUser): Promise<ClientDashboardData> {
    return this.reportsRepository.getClientDashboard(actor.id);
  }

  async getReportsOverview(actor: AuthenticatedUser): Promise<ReportsOverviewData> {
    const hasGlobalScope = actor.permissions.includes(PERMISSIONS.CUSTOMERS_READ_ALL);
    const employeeId = hasGlobalScope
      ? null
      : await this.reportsRepository.findEmployeeIdByUserId(actor.id);
    return this.reportsRepository.getReportsOverview(employeeId);
  }
}
