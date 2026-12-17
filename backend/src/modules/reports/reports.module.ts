import { Module } from '@nestjs/common';
import { ReportsService } from './application/reports.service';
import { REPORTS_REPOSITORY } from './domain/reports.repository';
import { PrismaReportsRepository } from './infrastructure/prisma-reports.repository';
import { DashboardsController } from './presentation/dashboards.controller';
import { ReportsController } from './presentation/reports.controller';

@Module({
  controllers: [DashboardsController, ReportsController],
  providers: [
    ReportsService,
    {
      provide: REPORTS_REPOSITORY,
      useClass: PrismaReportsRepository,
    },
  ],
  exports: [ReportsService],
})
export class ReportsModule {}
