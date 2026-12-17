import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { ReportsService } from '../application/reports.service';
import type { ReportsOverviewData } from '../domain/reports.types';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('overview')
  @RequirePermissions(PERMISSIONS.REPORTS_READ)
  @ApiOperation({ summary: 'Get commercial and operational analytics overview scoped by role' })
  getOverview(@CurrentUser() actor: AuthenticatedUser): Promise<ReportsOverviewData> {
    return this.reportsService.getReportsOverview(actor);
  }
}
