import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../../src/app.factory';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/database/prisma.service';
import {
  HEALTH_CHECKER_PORT,
  type HealthCheckerPort,
} from '../../src/modules/health/domain/health-status.type';

const TEST_ENV_DEFAULTS: Record<string, string> = {
  NODE_ENV: 'test',
  PORT: '3001',
  DATABASE_URL: 'postgresql://crm_test_user:change_me_test_password@localhost:5433/crm_test_db',
  FRONTEND_URL: 'http://localhost:5173',
  JWT_ACCESS_SECRET: 'integration_test_secret_key_at_least_32_chars_long',
};

function applyTestEnvDefaults(): void {
  for (const [key, value] of Object.entries(TEST_ENV_DEFAULTS)) {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

describe('Health Endpoint & Global Middleware (Integration)', () => {
  beforeAll(() => {
    applyTestEnvDefaults();
  });

  describe('when database is healthy', () => {
    let app: INestApplication;

    beforeAll(async () => {
      const healthyChecker: HealthCheckerPort = {
        isDatabaseHealthy: async () => true,
      };

      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(PrismaService)
        .useValue({ isHealthy: async () => true })
        .overrideProvider(HEALTH_CHECKER_PORT)
        .useValue(healthyChecker)
        .compile();

      app = moduleFixture.createNestApplication();
      configureApp(app);
      await app.init();
    });

    afterAll(async () => {
      await app.close();
    });

    it('GET /api/v1/health returns 200 with enveloped health payload and security headers', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

      expect(response.headers['x-request-id']).toBeDefined();
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.body).toEqual({
        data: expect.objectContaining({
          status: 'ok',
          service: 'crm-backend',
          database: 'up',
        }),
      });
    });

    it('GET /api/v1/non-existent returns standardized 404 error envelope', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/non-existent')
        .set('x-request-id', 'custom-req-404')
        .expect(404);

      expect(response.headers['x-request-id']).toBe('custom-req-404');
      expect(response.body).toEqual(
        expect.objectContaining({
          statusCode: 404,
          errorCode: 'NOT_FOUND',
          path: '/api/v1/non-existent',
          requestId: 'custom-req-404',
        }),
      );
    });
  });

  describe('when database is unreachable', () => {
    let app: INestApplication;

    beforeAll(async () => {
      const failingChecker: HealthCheckerPort = {
        isDatabaseHealthy: async () => false,
      };

      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(PrismaService)
        .useValue({ isHealthy: async () => false })
        .overrideProvider(HEALTH_CHECKER_PORT)
        .useValue(failingChecker)
        .compile();

      app = moduleFixture.createNestApplication();
      configureApp(app);
      await app.init();
    });

    afterAll(async () => {
      await app.close();
    });

    it('GET /api/v1/health returns 503 with degraded status', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/health').expect(503);

      expect(response.body).toEqual({
        data: expect.objectContaining({
          status: 'degraded',
          database: 'down',
        }),
      });
    });
  });
});
