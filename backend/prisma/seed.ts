import { EmployeeStatus, PrismaClient, UserStatus } from '@prisma/client';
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
    );
  }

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

    const roleId = roleIdByCode.get(seedUser.role);
    if (roleId) {
      await client.userRole.upsert({
        where: { userId_roleId: { userId, roleId } },
        update: {},
        create: { userId, roleId },
      });
    }

    if (seedUser.role === SYSTEM_ROLES.EMPLOYEE) {
      await client.employee.upsert({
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
