import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import type { HealthCheckerPort } from '../domain/health-status.type';

@Injectable()
export class PrismaHealthChecker implements HealthCheckerPort {
  constructor(private readonly prisma: PrismaService) {}

  isDatabaseHealthy(): Promise<boolean> {
    return this.prisma.isHealthy();
  }
}
