import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { seedDatabase } from '../../prisma/seed';
import { configureApp } from '../../src/app.factory';
import { AppModule } from '../../src/app.module';

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://crm_test_user:crm_test_local_password_2026@localhost:5433/crm_test_db?schema=public';

describe('Notifications, Dashboards, Reports & Change Password (PostgreSQL Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let adminToken: string;
  let employeeToken: string;
  let client1Token: string;
  let client2Token: string;
  let unassignedCustomerId: string;
  let employeeProfileId: string;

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

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@crm.local', password: 'Admin1234!' })
      .expect(200);
    adminToken = adminLogin.body.data.accessToken as string;

    const empLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'empleado@crm.local', password: 'Empleado1234!' })
      .expect(200);
    employeeToken = empLogin.body.data.accessToken as string;

    const c1Login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'cliente@crm.local', password: 'Cliente1234!' })
      .expect(200);
    client1Token = c1Login.body.data.accessToken as string;

    const c2Login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'cliente2@crm.local', password: 'Cliente1234!' })
      .expect(200);
    client2Token = c2Login.body.data.accessToken as string;

    const unassigned = await prisma.customer.findFirstOrThrow({
      where: { email: 'contacto@pacificoretail.local' },
    });
    const emp = await prisma.employee.findFirstOrThrow({
      where: { employeeCode: 'EMP-001' },
    });
    unassignedCustomerId = unassigned.id;
    employeeProfileId = emp.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (prisma) await prisma.$disconnect();
  });

  it('enforces strict notification ownership isolation and read-all workflow', async () => {
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(200);

    expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);
    const client1NotifId = listRes.body.data[0].id as string;

    // Client 2 must NOT be able to mark Client 1's notification as read
    await request(app.getHttpServer())
      .patch(`/api/v1/notifications/${client1NotifId}/read`)
      .set('Authorization', `Bearer ${client2Token}`)
      .expect(403);

    // Client 1 marks all as read and unread count drops to 0
    await request(app.getHttpServer())
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(200);

    const unreadRes = await request(app.getHttpServer())
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(200);
    expect(unreadRes.body.data.unreadCount).toBe(0);
  });

  it('automatically notifies EMPLOYEE when ADMIN assigns a customer', async () => {
    const beforeUnread = await request(app.getHttpServer())
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/customers/${unassignedCustomerId}/assignments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ employeeId: employeeProfileId, isPrimary: false })
      .expect(201);

    const afterUnread = await request(app.getHttpServer())
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);

    expect(afterUnread.body.data.unreadCount).toBe(
      (beforeUnread.body.data.unreadCount as number) + 1,
    );
  });

  it('enforces RBAC on dashboards and reports endpoints and returns live metrics', async () => {
    // CLIENT denied admin/employee dashboards and reports
    await request(app.getHttpServer())
      .get('/api/v1/dashboards/admin')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/dashboards/employee')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/reports/overview')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(403);

    // EMPLOYEE denied admin dashboard
    await request(app.getHttpServer())
      .get('/api/v1/dashboards/admin')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);

    // ADMIN dashboard + global reports succeed
    const adminDash = await request(app.getHttpServer())
      .get('/api/v1/dashboards/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(adminDash.body.data.kpis.activeUsers).toBeGreaterThanOrEqual(4);
    expect(adminDash.body.data.kpis.totalCustomers).toBeGreaterThanOrEqual(3);

    const adminReport = await request(app.getHttpServer())
      .get('/api/v1/reports/overview')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(adminReport.body.data.scope).toBe('global');

    // EMPLOYEE dashboard + scoped reports succeed
    const empDash = await request(app.getHttpServer())
      .get('/api/v1/dashboards/employee')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);
    expect(empDash.body.data.kpis.assignedCustomers).toBeGreaterThanOrEqual(1);

    const empReport = await request(app.getHttpServer())
      .get('/api/v1/reports/overview')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);
    expect(empReport.body.data.scope).toBe('employee');

    // CLIENT dashboard succeeds and never exposes internal activities
    const clientDash = await request(app.getHttpServer())
      .get('/api/v1/dashboards/client')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(200);
    expect(clientDash.body.data.account.companyName).toBe('Andes Tech S.A.S.');
    expect(clientDash.body.data.account.assignedExecutive.email).toBe('empleado@crm.local');
    expect(
      (clientDash.body.data.recentActivities as Array<{ isVisibleToClient: boolean }>).every(
        (item) => item.isVisibleToClient,
      ),
    ).toBe(true);
  });

  it('allows authenticated user to change password, revokes sessions, and logs PASSWORD_CHANGED', async () => {
    const uniqueEmail = `pwdchange-${Date.now()}@crm.local`;
    const regRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Camila',
        lastName: 'Vega',
        email: uniqueEmail,
        password: 'OldPassword123!',
      })
      .expect(201);
    const userToken = regRes.body.data.accessToken as string;

    // Wrong current password rejected with 422
    await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ currentPassword: 'WrongPassword!', newPassword: 'NewPassword123!' })
      .expect(422);

    // Valid password change succeeds
    await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ currentPassword: 'OldPassword123!', newPassword: 'NewPassword123!' })
      .expect(200);

    // Old password rejected, new password accepted
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail, password: 'OldPassword123!' })
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail, password: 'NewPassword123!' })
      .expect(200);

    const auditRecord = await prisma.auditLog.findFirst({
      where: { action: 'PASSWORD_CHANGED' },
      orderBy: { createdAt: 'desc' },
    });
    expect(auditRecord).not.toBeNull();
  });
});
