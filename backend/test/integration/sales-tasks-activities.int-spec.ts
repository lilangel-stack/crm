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

describe('Sales, Tasks and Activities (PostgreSQL Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let adminToken: string;
  let employeeToken: string;
  let clientToken: string;
  let assignedCustomerId: string;
  let unassignedCustomerId: string;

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

    const clientLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'cliente@crm.local', password: 'Cliente1234!' })
      .expect(200);
    clientToken = clientLogin.body.data.accessToken as string;

    const assigned = await prisma.customer.findFirstOrThrow({
      where: { email: 'cliente@crm.local' },
    });
    const unassigned = await prisma.customer.findFirstOrThrow({
      where: { email: 'contacto@pacificoretail.local' },
    });
    assignedCustomerId = assigned.id;
    unassignedCustomerId = unassigned.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (prisma) await prisma.$disconnect();
  });

  it('enforces opportunity scope, stage closure lifecycle and rejects CLIENT from /opportunities', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/opportunities')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(403);

    // EMPLOYEE cannot create opportunity on unassigned customer
    await request(app.getHttpServer())
      .post('/api/v1/opportunities')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ customerId: unassignedCustomerId, title: 'Unauthorized Deal', amount: 1000 })
      .expect(403);

    // EMPLOYEE creates opportunity on assigned customer and moves it to WON
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/opportunities')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        customerId: assignedCustomerId,
        title: 'Expansión Módulos BI',
        amount: 9500,
        stage: 'QUALIFIED',
      })
      .expect(201);

    const oppId = createRes.body.data.id as string;
    expect(createRes.body.data.closedAt).toBeNull();

    const wonRes = await request(app.getHttpServer())
      .patch(`/api/v1/opportunities/${oppId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ stage: 'WON' })
      .expect(200);

    expect(wonRes.body.data.probability).toBe(100);
    expect(wonRes.body.data.closedAt).not.toBeNull();
  });

  it('manages tasks lifecycle with automatic completedAt and blocks CLIENT from creating tasks', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ title: 'Client illegal task' })
      .expect(403);

    const createRes = await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        title: 'Preparar demo técnica',
        priority: 'HIGH',
        customerId: assignedCustomerId,
      })
      .expect(201);

    const taskId = createRes.body.data.id as string;
    expect(createRes.body.data.completedAt).toBeNull();

    const completedRes = await request(app.getHttpServer())
      .patch(`/api/v1/tasks/${taskId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ status: 'COMPLETED' })
      .expect(200);

    expect(completedRes.body.data.status).toBe('COMPLETED');
    expect(completedRes.body.data.completedAt).not.toBeNull();
  });

  it('hides internal notes (isVisibleToClient=false) from CLIENT while showing visible interactions', async () => {
    // EMPLOYEE registers 1 internal note and 1 client-visible call
    await request(app.getHttpServer())
      .post('/api/v1/activities')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        type: 'NOTE',
        subject: 'Secreto interno margen',
        customerId: assignedCustomerId,
        isVisibleToClient: false,
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/activities')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        type: 'CALL',
        subject: 'Llamada de confirmación entregables',
        customerId: assignedCustomerId,
        isVisibleToClient: true,
      })
      .expect(201);

    // CLIENT cannot create activities
    await request(app.getHttpServer())
      .post('/api/v1/activities')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        type: 'NOTE',
        subject: 'Not allowed',
        customerId: assignedCustomerId,
      })
      .expect(403);

    // CLIENT sees ONLY isVisibleToClient=true activities (never internal notes!)
    const clientActs = await request(app.getHttpServer())
      .get('/api/v1/activities')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(200);

    const subjects = (clientActs.body.data as Array<{ subject: string }>).map((a) => a.subject);
    expect(subjects).toContain('Llamada de confirmación entregables');
    expect(subjects).not.toContain('Secreto interno margen');
    expect(subjects).not.toContain('Nota interna de negociación');

    // ADMIN sees internal notes too
    const adminActs = await request(app.getHttpServer())
      .get('/api/v1/activities')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const adminSubjects = (adminActs.body.data as Array<{ subject: string }>).map((a) => a.subject);
    expect(adminSubjects).toContain('Secreto interno margen');
  });
});
