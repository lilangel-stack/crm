import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { SalesService } from './application/sales.service';
import { OPPORTUNITY_REPOSITORY } from './domain/opportunity.repository';
import { PrismaOpportunityRepository } from './infrastructure/prisma-opportunity.repository';
import { SalesController } from './presentation/sales.controller';

@Module({
  imports: [AuditModule],
  controllers: [SalesController],
  providers: [
    SalesService,
    {
      provide: OPPORTUNITY_REPOSITORY,
      useClass: PrismaOpportunityRepository,
    },
  ],
  exports: [SalesService],
})
export class SalesModule {}
