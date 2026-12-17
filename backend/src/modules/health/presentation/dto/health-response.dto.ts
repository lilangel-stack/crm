import { ApiProperty } from '@nestjs/swagger';
import type { DependencyHealthState, ServiceHealthState } from '../../domain/health-status.type';

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok', 'degraded'], example: 'ok' })
  status: ServiceHealthState;

  @ApiProperty({ example: 'crm-backend' })
  service: string;

  @ApiProperty({ example: 'development' })
  environment: string;

  @ApiProperty({ enum: ['up', 'down'], example: 'up' })
  database: DependencyHealthState;

  @ApiProperty({ example: 42 })
  uptimeSeconds: number;

  @ApiProperty({ example: '2026-12-17T20:22:00.000Z' })
  timestamp: string;
}
