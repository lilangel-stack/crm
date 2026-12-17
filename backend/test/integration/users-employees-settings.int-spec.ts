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

describe('Users, Employees and Settings (PostgreSQL Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let adminToken: string;
  let clientToken: string;
  let employeeToken: string;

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

    const adminRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@crm.local', password: 'Admin1234!' })
      .expect(200);
    adminToken = adminRes.body.data.accessToken as string;

    const clientRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'cliente@crm.local', password: 'Cliente1234!' })
      .expect(200);
    clientToken = clientRes.body.data.accessToken as string;

    const empRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'empleado@crm.local', password: 'Empleado1234!' })
      .expect(200);
    employeeToken = empRes.body.data.accessToken as string;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (prisma) await prisma.$disconnect();
  });

  it('rejects CLIENT and EMPLOYEE from administrative users, employees and settings endpoints', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/employees')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/settings')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);
  });

  it('allows CLIENT to update only their own profile via PATCH /users/me', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ firstName: 'Carlos Alberto', phone: '+57 300 111 2222' })
      .expect(200);

    expect(res.body.data.firstName).toBe('Carlos Alberto');
    expect(res.body.data.phone).toBe('+57 300 111 2222');
  });

  it('supports full ADMIN CRUD on users with session revocation on suspend and soft-delete', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'usuario.nuevo@crm.local',
        password: 'UserPass123!',
        firstName: 'Lucía',
        lastName: 'Rojas',
        roleCodes: ['CLIENT'],
      })
      .expect(201);

    const userId = createRes.body.data.id as string;
    expect(createRes.body.data.passwordHash).toBeUndefined();

    // New user can log in
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'usuario.nuevo@crm.local', password: 'UserPass123!' })
      .expect(200);

    // Suspend user -> login is rejected with 403
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED' })
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'usuario.nuevo@crm.local', password: 'UserPass123!' })
      .expect(403);

    // Soft-delete user
    await request(app.getHttpServer())
      .delete(`/api/v1/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/api/v1/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });

  it('creates an employee transactionally with User + EMPLOYEE role and allows immediate login', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employeeCode: 'EMP-200',
        email: 'vendedor.200@crm.local',
        password: 'EmpPassword123!',
        firstName: 'Mateo',
        lastName: 'Silva',
        department: 'Ventas Enterprise',
        jobTitle: 'Ejecutivo Senior',
      })
      .expect(201);

    const empId = createRes.body.data.id as string;
    expect(createRes.body.data.employeeCode).toBe('EMP-200');
    expect(createRes.body.data.user.roles).toContain('EMPLOYEE');

    // Duplicate employeeCode rejected with 409
    await request(app.getHttpServer())
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employeeCode: 'EMP-200',
        email: 'otro@crm.local',
        password: 'EmpPassword123!',
        firstName: 'Otro',
        lastName: 'Usuario',
      })
      .expect(409);

    // Newly created employee can authenticate immediately
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'vendedor.200@crm.local', password: 'EmpPassword123!' })
      .expect(200);

    // Update employee department
    const updateRes = await request(app.getHttpServer())
      .patch(`/api/v1/employees/${empId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ department: 'Cuentas Clave', status: 'ON_LEAVE' })
      .expect(200);

    expect(updateRes.body.data.department).toBe('Cuentas Clave');
    expect(updateRes.body.data.status).toBe('ON_LEAVE');
  });

  it('updates platform settings with audit trail and enforces self_registration_enabled live', async () => {
    const publicRes = await request(app.getHttpServer()).get('/api/v1/settings/public').expect(200);
    expect(publicRes.body.data.self_registration_enabled).toBe(true);

    // Disable public self-registration
    await request(app.getHttpServer())
      .patch('/api/v1/settings/self_registration_enabled')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ value: false })
      .expect(200);

    // Public registration must now be rejected with 403
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Blocked',
        lastName: 'Client',
        email: 'blocked.client@example.com',
        password: 'Password123!',
      })
      .expect(403);

    // Restore setting and confirm audit entry exists
    await request(app.getHttpServer())
      .patch('/api/v1/settings/self_registration_enabled')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ value: true })
      .expect(200);

    const auditRes = await request(app.getHttpServer())
      .get('/api/v1/audit-logs?action=SETTING_UPDATED')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(auditRes.body.data.length).toBeGreaterThanOrEqual(2);
  });
});
