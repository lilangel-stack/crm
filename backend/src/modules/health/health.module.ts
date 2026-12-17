import { Module } from '@nestjs/common';
import { GetHealthUseCase } from './application/get-health.use-case';
import { HEALTH_CHECKER_PORT } from './domain/health-status.type';
import { PrismaHealthChecker } from './infrastructure/prisma-health.checker';
import { HealthController } from './presentation/health.controller';

@Module({
  controllers: [HealthController],
  providers: [
    GetHealthUseCase,
    {
      provide: HEALTH_CHECKER_PORT,
      useClass: PrismaHealthChecker,
    },
  ],
  exports: [GetHealthUseCase],
})
export class HealthModule {}
