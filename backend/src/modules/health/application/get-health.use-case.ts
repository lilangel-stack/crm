import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvConfig } from '../../../config/env.schema';
import {
  HEALTH_CHECKER_PORT,
  type HealthCheckerPort,
  type HealthCheckResult,
} from '../domain/health-status.type';

@Injectable()
export class GetHealthUseCase {
  constructor(
    @Inject(HEALTH_CHECKER_PORT)
    private readonly healthChecker: HealthCheckerPort,
    private readonly configService: ConfigService<EnvConfig, true>,
  ) {}

  async execute(): Promise<HealthCheckResult> {
    const dbHealthy = await this.healthChecker.isDatabaseHealthy();
    const environment = this.configService.get('NODE_ENV', { infer: true });

    return {
      status: dbHealthy ? 'ok' : 'degraded',
      service: 'crm-backend',
      environment,
      database: dbHealthy ? 'up' : 'down',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
