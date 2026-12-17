import {
  ActivityType,
  CustomerStatus,
  CustomerType,
  EmployeeStatus,
  OpportunityStage,
  PrismaClient,
  TaskPriority,
  TaskStatus,
  UserStatus,
} from '@prisma/client';
import * as argon2 from 'argon2';
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_CATALOG,
  SYSTEM_ROLES,
  type SystemRoleCode,
} from '../src/common/constants/permissions.constant';

const prisma = new PrismaClient();

async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function seedDatabase(client: PrismaClient = prisma): Promise<void> {
  // 1. Seed Permissions
  const permissionIdByCode = new Map<string, string>();
  for (const perm of PERMISSION_CATALOG) {
    const record = await client.permission.upsert({
      where: { code: perm.code },
      update: {
        resource: perm.resource,
        action: perm.action,
        description: perm.description,
      },
      create: {
        code: perm.code,
        resource: perm.resource,
        action: perm.action,
        description: perm.description,
      },
    });
    permissionIdByCode.set(record.code, record.id);
  }

  // 2. Seed System Roles
  const roleDefinitions: Array<{ code: SystemRoleCode; name: string; description: string }> = [
    {
      code: SYSTEM_ROLES.ADMIN,
      name: 'Administrador',
      description: 'Control administrativo total de la plataforma CRM.',
    },
    {
      code: SYSTEM_ROLES.EMPLOYEE,
      name: 'Empleado',
      description: 'Gestión operativa de clientes asignados, ventas, tareas y actividades.',
    },
    {
      code: SYSTEM_ROLES.CLIENT,
      name: 'Cliente',
      description: 'Acceso restringido al portal personal del cliente.',
    },
  ];

  const roleIdByCode = new Map<SystemRoleCode, string>();
  for (const roleDef of roleDefinitions) {
    const role = await client.role.upsert({
      where: { code: roleDef.code },
      update: {
        name: roleDef.name,
        description: roleDef.description,
        isSystem: true,
      },
      create: {
        code: roleDef.code,
        name: roleDef.name,
        description: roleDef.description,
        isSystem: true,
      },
    });
    roleIdByCode.set(roleDef.code, role.id);

    const permissionCodes = DEFAULT_ROLE_PERMISSIONS[roleDef.code];
    for (const permCode of permissionCodes) {
      const permissionId = permissionIdByCode.get(permCode);
      if (!permissionId) continue;

      await client.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId,
        },
      });
    }
  }

  // 3. Seed Default Platform Settings
  const defaultSettings = [
    {
      key: 'self_registration_enabled',
      value: true,
      category: 'auth',
      description: 'Permite el auto-registro público de cuentas con rol CLIENT.',
      isPublic: true,
    },
    {
      key: 'default_currency',
      value: 'USD',
      category: 'general',
      description: 'Moneda predeterminada para oportunidades comerciales.',
      isPublic: true,
    },
    {
      key: 'company_name',
      value: 'CRM Ventas',
      category: 'general',
      description: 'Nombre visible de la organización en la plataforma.',
      isPublic: true,
    },
  ];

  for (const setting of defaultSettings) {
    await client.systemSetting.upsert({
      where: { key: setting.key },
      update: {
        category: setting.category,
        description: setting.description,
        isPublic: setting.isPublic,
      },
      create: setting,
    });
  }

  // 4. Seed Initial Admin (and dev/test demo accounts in non-production)
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? 'admin@crm.local').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin1234!';

  const seedUsers: Array<{
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: SystemRoleCode;
  }> = [
    {
      email: adminEmail,
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'Sistema',
      role: SYSTEM_ROLES.ADMIN,
    },
  ];

  if (process.env.NODE_ENV !== 'production') {
    seedUsers.push(
      {
        email: 'empleado@crm.local',
        password: process.env.SEED_EMPLOYEE_PASSWORD ?? 'Empleado1234!',
        firstName: 'Sofía',
        lastName: 'Comercial',
        role: SYSTEM_ROLES.EMPLOYEE,
      },
      {
        email: 'cliente@crm.local',
        password: process.env.SEED_CLIENT_PASSWORD ?? 'Cliente1234!',
        firstName: 'Carlos',
        lastName: 'Cliente',
        role: SYSTEM_ROLES.CLIENT,
      },
      {
        email: 'cliente2@crm.local',
        password: process.env.SEED_CLIENT_PASSWORD ?? 'Cliente1234!',
        firstName: 'Valeria',
        lastName: 'Mendoza',
        role: SYSTEM_ROLES.CLIENT,
      },
    );
  }

  const userIdByEmail = new Map<string, string>();
  let seededEmployeeId: string | null = null;

  for (const seedUser of seedUsers) {
    const existing = await client.user.findUnique({ where: { email: seedUser.email } });
    const userId = existing
      ? existing.id
      : (
          await client.user.create({
            data: {
              email: seedUser.email,
              passwordHash: await hashPassword(seedUser.password),
              firstName: seedUser.firstName,
              lastName: seedUser.lastName,
              status: UserStatus.ACTIVE,
            },
          })
        ).id;

    userIdByEmail.set(seedUser.email, userId);

    const roleId = roleIdByCode.get(seedUser.role);
    if (roleId) {
      await client.userRole.upsert({
        where: { userId_roleId: { userId, roleId } },
        update: {},
        create: { userId, roleId },
      });
    }

    if (seedUser.role === SYSTEM_ROLES.EMPLOYEE) {
      const emp = await client.employee.upsert({
        where: { userId },
        update: {},
        create: {
          userId,
          employeeCode: 'EMP-001',
          department: 'Ventas',
          jobTitle: 'Ejecutivo Comercial',
          status: EmployeeStatus.ACTIVE,
        },
      });
      seededEmployeeId = emp.id;
    }
  }

  // 5. Seed Demo Customers & Assignment (non-production only)
  if (process.env.NODE_ENV !== 'production') {
    const adminUserId = userIdByEmail.get(adminEmail);
    const client1UserId = userIdByEmail.get('cliente@crm.local');
    const client2UserId = userIdByEmail.get('cliente2@crm.local');

    if (adminUserId && client1UserId) {
      const customer1 = await client.customer.upsert({
        where: { userId: client1UserId },
        update: {},
        create: {
          userId: client1UserId,
          type: CustomerType.COMPANY,
          companyName: 'Andes Tech S.A.S.',
          firstName: 'Carlos',
          lastName: 'Cliente',
          email: 'cliente@crm.local',
          phone: '+57 300 100 2000',
          address: 'Av. Principal 123, Bogotá',
          status: CustomerStatus.ACTIVE,
          source: 'Portal Web',
          createdById: adminUserId,
        },
      });

      if (seededEmployeeId) {
        const existingAssignment = await client.customerAssignment.findFirst({
          where: {
            customerId: customer1.id,
            employeeId: seededEmployeeId,
            unassignedAt: null,
          },
        });
        if (!existingAssignment) {
          await client.customerAssignment.create({
            data: {
              customerId: customer1.id,
              employeeId: seededEmployeeId,
              isPrimary: true,
              assignedById: adminUserId,
            },
          });
        }

        // Seed demo Opportunity, Task and Activities for Andes Tech
        const employeeUserId = userIdByEmail.get('empleado@crm.local');
        const existingOpp = await client.opportunity.findFirst({
          where: { customerId: customer1.id, title: 'Renovación Licencia Enterprise 2026' },
        });
        const oppId = existingOpp
          ? existingOpp.id
          : (
              await client.opportunity.create({
                data: {
                  customerId: customer1.id,
                  ownerEmployeeId: seededEmployeeId,
                  title: 'Renovación Licencia Enterprise 2026',
                  description: 'Expansión anual de 50 usuarios corporativos.',
                  stage: OpportunityStage.PROPOSAL,
                  amount: 18500,
                  currency: 'USD',
                  probability: 65,
                },
              })
            ).id;

        if (employeeUserId) {
          const existingTask = await client.task.findFirst({
            where: { customerId: customer1.id, title: 'Enviar propuesta final firmada' },
          });
          if (!existingTask) {
            await client.task.create({
              data: {
                title: 'Enviar propuesta final firmada',
                description: 'Confirmar alcance técnico y condiciones de pago.',
                status: TaskStatus.IN_PROGRESS,
                priority: TaskPriority.HIGH,
                assignedToUserId: employeeUserId,
                createdByUserId: adminUserId,
                customerId: customer1.id,
                opportunityId: oppId,
              },
            });
          }

          const existingPublicActivity = await client.activity.findFirst({
            where: { customerId: customer1.id, subject: 'Reunión inicial de onboarding' },
          });
          if (!existingPublicActivity) {
            await client.activity.create({
              data: {
                type: ActivityType.MEETING,
                subject: 'Reunión inicial de onboarding',
                description: 'Se revisó el cronograma de implementación con el cliente.',
                customerId: customer1.id,
                opportunityId: oppId,
                performedByUserId: employeeUserId,
                isVisibleToClient: true,
              },
            });
          }

          const existingInternalNote = await client.activity.findFirst({
            where: { customerId: customer1.id, subject: 'Nota interna de negociación' },
          });
          if (!existingInternalNote) {
            await client.activity.create({
              data: {
                type: ActivityType.NOTE,
                subject: 'Nota interna de negociación',
                description: 'Descuento máximo autorizado por dirección: 12%.',
                customerId: customer1.id,
                opportunityId: oppId,
                performedByUserId: employeeUserId,
                isVisibleToClient: false,
              },
            });
          }

          const existingClientNotif = await client.notification.findFirst({
            where: {
              recipientUserId: client1UserId,
              title: 'Bienvenido al Portal de Clientes',
            },
          });
          if (!existingClientNotif) {
            await client.notification.create({
              data: {
                recipientUserId: client1UserId,
                type: 'SYSTEM_WELCOME',
                title: 'Bienvenido al Portal de Clientes',
                message: 'Tu ejecutivo comercial Sofía Comercial está disponible para ayudarte.',
                entityType: 'Customer',
                entityId: customer1.id,
              },
            });
          }

          const existingEmpNotif = await client.notification.findFirst({
            where: {
              recipientUserId: employeeUserId,
              title: 'Cliente asignado: Andes Tech S.A.S.',
            },
          });
          if (!existingEmpNotif) {
            await client.notification.create({
              data: {
                recipientUserId: employeeUserId,
                type: 'CUSTOMER_ASSIGNED',
                title: 'Cliente asignado: Andes Tech S.A.S.',
                message: 'Se te ha asignado como responsable principal de Andes Tech S.A.S.',
                entityType: 'Customer',
                entityId: customer1.id,
              },
            });
          }
        }
      }
    }

    if (adminUserId && client2UserId) {
      await client.customer.upsert({
        where: { userId: client2UserId },
        update: {},
        create: {
          userId: client2UserId,
          type: CustomerType.COMPANY,
          companyName: 'Norte Logística Ltda.',
          firstName: 'Valeria',
          lastName: 'Mendoza',
          email: 'cliente2@crm.local',
          phone: '+57 311 222 3333',
          status: CustomerStatus.ACTIVE,
          source: 'Referido',
          createdById: adminUserId,
        },
      });
    }

    if (adminUserId) {
      const unassignedCustomer = await client.customer.findFirst({
        where: { email: 'contacto@pacificoretail.local', deletedAt: null },
      });
      if (!unassignedCustomer) {
        await client.customer.create({
          data: {
            type: CustomerType.COMPANY,
            companyName: 'Pacífico Retail',
            firstName: 'Andrés',
            lastName: 'Castro',
            email: 'contacto@pacificoretail.local',
            phone: '+57 315 444 5555',
            status: CustomerStatus.PROSPECT,
            source: 'Evento',
            createdById: adminUserId,
          },
        });
      }
    }
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Database seed completed successfully.');
    })
    .catch((error: unknown) => {
      console.error('Database seed failed:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
