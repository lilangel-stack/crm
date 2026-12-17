import { ConfigService } from '@nestjs/config';
import type { EnvConfig } from '../../../config/env.schema';
import type { HealthCheckerPort } from '../domain/health-status.type';
import { GetHealthUseCase } from './get-health.use-case';

describe('GetHealthUseCase', () => {
  const createConfigService = (env: EnvConfig['NODE_ENV']): ConfigService<EnvConfig, true> =>
    ({
      get: jest.fn().mockReturnValue(env),
    }) as unknown as ConfigService<EnvConfig, true>;

  it('returns status ok and database up when database check succeeds', async () => {
    const checker: HealthCheckerPort = {
      isDatabaseHealthy: jest.fn().mockResolvedValue(true),
    };
    const useCase = new GetHealthUseCase(checker, createConfigService('test'));

    const result = await useCase.execute();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('up');
    expect(result.service).toBe('crm-backend');
    expect(result.environment).toBe('test');
    expect(typeof result.uptimeSeconds).toBe('number');
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });

  it('returns status degraded and database down when database check fails', async () => {
    const checker: HealthCheckerPort = {
      isDatabaseHealthy: jest.fn().mockResolvedValue(false),
    };
    const useCase = new GetHealthUseCase(checker, createConfigService('development'));

    const result = await useCase.execute();

    expect(result.status).toBe('degraded');
    expect(result.database).toBe('down');
    expect(result.environment).toBe('development');
  });
});
