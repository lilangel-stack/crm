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

describe('Customers, Assignments & Anti-IDOR Ownership (PostgreSQL Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let adminToken: string;
  let employeeToken: string;
  let client1Token: string;
  let client1CustomerId: string;
  let client2CustomerId: string;
  let unassignedCustomerId: string;
  let seededEmployeeId: string;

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

    const c1 = await prisma.customer.findFirstOrThrow({
      where: { email: 'cliente@crm.local' },
    });
    const c2 = await prisma.customer.findFirstOrThrow({
      where: { email: 'cliente2@crm.local' },
    });
    const unassigned = await prisma.customer.findFirstOrThrow({
      where: { email: 'contacto@pacificoretail.local' },
    });
    const emp = await prisma.employee.findFirstOrThrow({
      where: { employeeCode: 'EMP-001' },
    });

    client1CustomerId = c1.id;
    client2CustomerId = c2.id;
    unassignedCustomerId = unassigned.id;
    seededEmployeeId = emp.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (prisma) await prisma.$disconnect();
  });

  it('enforces anti-IDOR for CLIENT: allows own profile, rejects list and other clients with 403 + audit', async () => {
    // CLIENT cannot list customers
    await request(app.getHttpServer())
      .get('/api/v1/customers')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(403);

    // CLIENT can read own customer record
    const ownRes = await request(app.getHttpServer())
      .get(`/api/v1/customers/${client1CustomerId}`)
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(200);
    expect(ownRes.body.data.email).toBe('cliente@crm.local');

    // IDOR attempt: CLIENT 1 requests CLIENT 2's customer ID -> 403 Forbidden
    await request(app.getHttpServer())
      .get(`/api/v1/customers/${client2CustomerId}`)
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(403);

    const idorAudit = await prisma.auditLog.findFirst({
      where: {
        action: 'UNAUTHORIZED_CUSTOMER_ACCESS_ATTEMPT',
        entityId: client2CustomerId,
      },
    });
    expect(idorAudit).not.toBeNull();

    // CLIENT cannot directly PATCH /customers/:id
    await request(app.getHttpServer())
      .patch(`/api/v1/customers/${client1CustomerId}`)
      .set('Authorization', `Bearer ${client1Token}`)
      .send({ status: 'INACTIVE' })
      .expect(403);

    // CLIENT can read & update own portal profile via /client/profile
    const profileRes = await request(app.getHttpServer())
      .get('/api/v1/client/profile')
      .set('Authorization', `Bearer ${client1Token}`)
      .expect(200);
    expect(profileRes.body.data.companyName).toBe('Andes Tech S.A.S.');
    expect(profileRes.body.data.assignedExecutive.email).toBe('empleado@crm.local');

    const updatedProfile = await request(app.getHttpServer())
      .patch('/api/v1/client/profile')
      .set('Authorization', `Bearer ${client1Token}`)
      .send({ phone: '+57 300 777 8888', address: 'Nueva Dirección 456' })
      .expect(200);
    expect(updatedProfile.body.data.phone).toBe('+57 300 777 8888');
    expect(updatedProfile.body.data.address).toBe('Nueva Dirección 456');
  });

  it('scopes EMPLOYEE strictly to assigned customers and auto-assigns customers created by EMPLOYEE', async () => {
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/customers')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);

    const listedIds = (listRes.body.data as Array<{ id: string }>).map((c) => c.id);
    expect(listedIds).toContain(client1CustomerId);
    expect(listedIds).not.toContain(unassignedCustomerId);
    expect(listedIds).not.toContain(client2CustomerId);

    // Accessing or updating unassigned customer -> 403 Forbidden
    await request(app.getHttpServer())
      .get(`/api/v1/customers/${unassignedCustomerId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/api/v1/customers/${unassignedCustomerId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ status: 'ACTIVE' })
      .expect(403);

    // EMPLOYEE cannot delete customers
    await request(app.getHttpServer())
      .delete(`/api/v1/customers/${client1CustomerId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);

    // EMPLOYEE creates a customer -> auto-assigned to them so they can immediately read & edit
    const createdByEmp = await request(app.getHttpServer())
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        type: 'COMPANY',
        companyName: 'Soluciones Delta',
        firstName: 'Raúl',
        lastName: 'Díaz',
        email: 'raul@delta.local',
      })
      .expect(201);

    const createdId = createdByEmp.body.data.id as string;
    expect(createdByEmp.body.data.activeAssignments).toHaveLength(1);
    expect(createdByEmp.body.data.activeAssignments[0].employeeId).toBe(seededEmployeeId);

    await request(app.getHttpServer())
      .patch(`/api/v1/customers/${createdId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ status: 'PROSPECT' })
      .expect(200);
  });

  it('allows ADMIN to view all customers, assign/unassign employees and soft-delete with audit logs', async () => {
    const allRes = await request(app.getHttpServer())
      .get('/api/v1/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(allRes.body.data.length).toBeGreaterThanOrEqual(3);

    // Assign EMP-001 to previously unassigned customer -> EMPLOYEE can now see it
    const assignRes = await request(app.getHttpServer())
      .post(`/api/v1/customers/${unassignedCustomerId}/assignments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ employeeId: seededEmployeeId, isPrimary: true })
      .expect(201);

    const assignmentId = assignRes.body.data.activeAssignments[0].id as string;

    await request(app.getHttpServer())
      .get(`/api/v1/customers/${unassignedCustomerId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200);

    // Unassign EMP-001 -> EMPLOYEE immediately loses access (403)
    await request(app.getHttpServer())
      .delete(`/api/v1/customers/${unassignedCustomerId}/assignments/${assignmentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/customers/${unassignedCustomerId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);

    // Soft-delete customer as ADMIN
    await request(app.getHttpServer())
      .delete(`/api/v1/customers/${unassignedCustomerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/api/v1/customers/${unassignedCustomerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });
});
