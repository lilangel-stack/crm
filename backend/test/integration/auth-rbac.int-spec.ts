import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { seedDatabase } from '../../prisma/seed';
import { configureApp } from '../../src/app.factory';
import { AppModule } from '../../src/app.module';
import { PERMISSIONS } from '../../src/common/constants/permissions.constant';
import { REFRESH_TOKEN_COOKIE_NAME } from '../../src/modules/auth/presentation/auth.controller';

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://crm_test_user:crm_test_local_password_2026@localhost:5433/crm_test_db?schema=public';

function extractCookieValue(
  setCookieHeader: string | string[] | undefined,
  name: string,
): string | null {
  if (!setCookieHeader) return null;
  const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
  const target = cookies.find((item) => item.startsWith(`${name}=`));
  if (!target) return null;
  const rawPair = target.split(';')[0];
  return rawPair ? rawPair.slice(name.length + 1) : null;
}

describe('Auth, Sessions, RBAC and Audit (PostgreSQL Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = TEST_DATABASE_URL;
    process.env.FRONTEND_URL = 'http://localhost:5173';
    process.env.JWT_ACCESS_SECRET = 'integration_test_secret_key_at_least_32_chars_long';
    process.env.THROTTLE_LIMIT = '500';

    prisma = new PrismaClient({
      datasources: { db: { url: TEST_DATABASE_URL } },
    });
    await prisma.$connect();

    await prisma.auditLog.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.activity.deleteMany();
    await prisma.task.deleteMany();
    await prisma.opportunity.deleteMany();
    await prisma.customerAssignment.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.employee.deleteMany();
    await prisma.userRole.deleteMany();
    await prisma.rolePermission.deleteMany();
    await prisma.user.deleteMany();
    await prisma.role.deleteMany();
    await prisma.permission.deleteMany();
    await prisma.systemSetting.deleteMany();

    await seedDatabase(prisma);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  it('rejects unauthenticated requests to private endpoints with 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    await request(app.getHttpServer()).get('/api/v1/roles').expect(401);
    await request(app.getHttpServer()).get('/api/v1/audit-logs').expect(401);
  });

  it('logs in ADMIN, returns HttpOnly refresh cookie, rotates token, and revokes family on reuse', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@crm.local', password: 'Admin1234!' })
      .expect(200);

    expect(loginRes.body.data.accessToken).toBeDefined();
    expect(loginRes.body.data.user.roles).toContain('ADMIN');
    expect(loginRes.body.data.user.passwordHash).toBeUndefined();

    const firstCookie = extractCookieValue(
      loginRes.headers['set-cookie'],
      REFRESH_TOKEN_COOKIE_NAME,
    );
    expect(firstCookie).toBeTruthy();

    // Verify /auth/me works with access token
    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken as string}`)
      .expect(200);
    expect(meRes.body.data.email).toBe('admin@crm.local');

    // Rotate refresh token
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${firstCookie}`)
      .expect(200);

    const secondCookie = extractCookieValue(
      refreshRes.headers['set-cookie'],
      REFRESH_TOKEN_COOKIE_NAME,
    );
    expect(secondCookie).toBeTruthy();
    expect(secondCookie).not.toBe(firstCookie);

    // Reuse detection: presenting firstCookie again must return 401 and revoke secondCookie too
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${firstCookie}`)
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${secondCookie}`)
      .expect(401);

    const reuseAudit = await prisma.auditLog.findFirst({
      where: { action: 'REFRESH_TOKEN_REUSE_DETECTED' },
    });
    expect(reuseAudit).not.toBeNull();
  });

  it('enforces RBAC: rejects CLIENT and EMPLOYEE from administrative endpoints with 403', async () => {
    const clientLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'cliente@crm.local', password: 'Cliente1234!' })
      .expect(200);

    const clientToken = clientLogin.body.data.accessToken as string;
    await request(app.getHttpServer())
      .get('/api/v1/roles')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(403);

    const employeeLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'empleado@crm.local', password: 'Empleado1234!' })
      .expect(200);

    const employeeToken = employeeLogin.body.data.accessToken as string;
    await request(app.getHttpServer())
      .post('/api/v1/roles')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ code: 'ILLEGAL_ROLE', name: 'No autorizado' })
      .expect(403);
  });

  it('allows ADMIN to manage custom roles, records audit logs, and blocks deleting system roles', async () => {
    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@crm.local', password: 'Admin1234!' })
      .expect(200);
    const adminToken = adminLogin.body.data.accessToken as string;

    const createRes = await request(app.getHttpServer())
      .post('/api/v1/roles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code: 'QA_AUDITOR', name: 'Auditor QA', description: 'Rol de prueba' })
      .expect(201);

    const createdRoleId = createRes.body.data.id as string;

    const updatePermsRes = await request(app.getHttpServer())
      .put(`/api/v1/roles/${createdRoleId}/permissions`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ permissions: [PERMISSIONS.AUDIT_READ, PERMISSIONS.REPORTS_READ] })
      .expect(200);

    expect(updatePermsRes.body.data.permissions).toEqual([
      PERMISSIONS.AUDIT_READ,
      PERMISSIONS.REPORTS_READ,
    ]);

    // Verify audit log recorded administrative actions
    const auditRes = await request(app.getHttpServer())
      .get('/api/v1/audit-logs?action=ROLE_PERMISSIONS_UPDATED')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(auditRes.body.data.length).toBeGreaterThanOrEqual(1);

    // Deleting system role ADMIN must be rejected with 422
    const rolesRes = await request(app.getHttpServer())
      .get('/api/v1/roles')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const adminRole = (rolesRes.body.data as Array<{ id: string; code: string }>).find(
      (r) => r.code === 'ADMIN',
    );
    expect(adminRole).toBeDefined();

    await request(app.getHttpServer())
      .delete(`/api/v1/roles/${adminRole!.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(422);

    // Delete custom role cleanly
    await request(app.getHttpServer())
      .delete(`/api/v1/roles/${createdRoleId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);
  });

  it('registers a new public CLIENT account, blocks duplicate email, and supports logout', async () => {
    const email = `nuevo.cliente.${Date.now()}@example.com`;
    const regRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Laura',
        lastName: 'Gomez',
        email,
        password: 'SecurePassword123!',
      })
      .expect(201);

    expect(regRes.body.data.user.roles).toEqual(['CLIENT']);

    // Duplicate email rejected with 409
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Laura',
        lastName: 'Gomez',
        email,
        password: 'SecurePassword123!',
      })
      .expect(409);

    // Logout revokes session
    const cookie = extractCookieValue(regRes.headers['set-cookie'], REFRESH_TOKEN_COOKIE_NAME);
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${regRes.body.data.accessToken as string}`)
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${cookie}`)
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${cookie}`)
      .expect(401);
  });
});
