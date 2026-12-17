import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { ReportsService } from '../application/reports.service';
import type {
  AdminDashboardData,
  ClientDashboardData,
  EmployeeDashboardData,
} from '../domain/reports.types';

@ApiTags('Dashboards')
@ApiBearerAuth()
@Controller('dashboards')
export class DashboardsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('admin')
  @RequirePermissions(PERMISSIONS.DASHBOARDS_ADMIN)
  @ApiOperation({ summary: 'Get aggregated executive metrics for the Admin Dashboard' })
  getAdminDashboard(): Promise<AdminDashboardData> {
    return this.reportsService.getAdminDashboard();
  }

  @Get('employee')
  @RequirePermissions(PERMISSIONS.DASHBOARDS_EMPLOYEE)
  @ApiOperation({ summary: 'Get scoped operational metrics for the Employee Dashboard' })
  getEmployeeDashboard(@CurrentUser() actor: AuthenticatedUser): Promise<EmployeeDashboardData> {
    return this.reportsService.getEmployeeDashboard(actor);
  }

  @Get('client')
  @RequirePermissions(PERMISSIONS.DASHBOARDS_CLIENT)
  @ApiOperation({ summary: 'Get own account summary for the Client Portal Dashboard' })
  getClientDashboard(@CurrentUser() actor: AuthenticatedUser): Promise<ClientDashboardData> {
    return this.reportsService.getClientDashboard(actor);
  }
}
