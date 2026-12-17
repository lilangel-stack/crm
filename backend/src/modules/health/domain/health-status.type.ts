export type ServiceHealthState = 'ok' | 'degraded';
export type DependencyHealthState = 'up' | 'down';

export interface HealthCheckResult {
  status: ServiceHealthState;
  service: string;
  environment: string;
  database: DependencyHealthState;
  uptimeSeconds: number;
  timestamp: string;
}

export const HEALTH_CHECKER_PORT = Symbol('HEALTH_CHECKER_PORT');

export interface HealthCheckerPort {
  isDatabaseHealthy(): Promise<boolean>;
}
