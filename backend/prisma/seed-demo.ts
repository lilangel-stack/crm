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
import { SYSTEM_ROLES, type SystemRoleCode } from '../src/common/constants/permissions.constant';
import { seedDatabase } from './seed';

const prisma = new PrismaClient();

async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function ensureUserWithRole(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status?: UserStatus;
  roleId: string;
  assignedById?: string;
}) {
  let user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash: await hashPassword(input.password),
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        status: input.status ?? UserStatus.ACTIVE,
      },
    });
  }

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: input.roleId } },
    update: {},
    create: {
      userId: user.id,
      roleId: input.roleId,
      assignedById: input.assignedById ?? null,
    },
  });

  return user;
}

async function seedDemoData(): Promise<void> {
  // Fast-path guard for cloud cold starts (e.g., Render): skip 100+ queries when demo dataset is already seeded
  if (process.env.FORCE_DEMO_SEED !== 'true') {
    const [existingAdmin, sentinelAudit] = await Promise.all([
      prisma.user.findUnique({ where: { email: 'admin@crm.local' }, select: { id: true } }),
      prisma.auditLog.findUnique({
        where: { id: '00000000-0000-4000-8000-000000000016' },
        select: { id: true },
      }),
    ]);
    if (existingAdmin && sentinelAudit) {
      console.log('Demo dataset already present — skipping seed for fast startup.');
      return;
    }
  }

  // Ensure base RBAC, settings, and core accounts exist first
  await seedDatabase(prisma);

  const admin = await prisma.user.findUniqueOrThrow({ where: { email: 'admin@crm.local' } });
  const roles = await prisma.role.findMany({
    where: {
      code: {
        in: [SYSTEM_ROLES.ADMIN, SYSTEM_ROLES.EMPLOYEE, SYSTEM_ROLES.CLIENT],
      },
    },
  });
  const roleIdByCode = new Map<SystemRoleCode, string>(
    roles.map((r) => [r.code as SystemRoleCode, r.id]),
  );

  const adminRoleId = roleIdByCode.get(SYSTEM_ROLES.ADMIN)!;
  const employeeRoleId = roleIdByCode.get(SYSTEM_ROLES.EMPLOYEE)!;
  const clientRoleId = roleIdByCode.get(SYSTEM_ROLES.CLIENT)!;

  // 1. Seed realistic team of Employees (multiple departments & statuses) + extra Users
  const demoEmployees: Array<{
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    userStatus: UserStatus;
    employeeCode: string;
    department: string;
    jobTitle: string;
    employeeStatus: EmployeeStatus;
    hireDate: Date;
  }> = [
    {
      email: 'marcos.ventas@crm.local',
      password: 'Ventas1234!',
      firstName: 'Marcos',
      lastName: 'Ramírez',
      phone: '+57 314 820 4410',
      userStatus: UserStatus.ACTIVE,
      employeeCode: 'EMP-002',
      department: 'Ventas Enterprise',
      jobTitle: 'Director Comercial',
      employeeStatus: EmployeeStatus.ACTIVE,
      hireDate: new Date('2024-02-15'),
    },
    {
      email: 'valeria.gomez@crm.local',
      password: 'Ventas1234!',
      firstName: 'Valeria',
      lastName: 'Gómez',
      phone: '+57 316 402 8819',
      userStatus: UserStatus.ACTIVE,
      employeeCode: 'EMP-003',
      department: 'Ventas SMB',
      jobTitle: 'Ejecutiva de Cuentas Senior',
      employeeStatus: EmployeeStatus.ACTIVE,
      hireDate: new Date('2024-06-03'),
    },
    {
      email: 'diego.torres@crm.local',
      password: 'Ventas1234!',
      firstName: 'Diego',
      lastName: 'Torres',
      phone: '+57 319 514 2270',
      userStatus: UserStatus.ACTIVE,
      employeeCode: 'EMP-004',
      department: 'Customer Success',
      jobTitle: 'Especialista de Onboarding',
      employeeStatus: EmployeeStatus.ACTIVE,
      hireDate: new Date('2025-01-10'),
    },
    {
      email: 'paula.morales@crm.local',
      password: 'Ventas1234!',
      firstName: 'Paula',
      lastName: 'Morales',
      phone: '+57 311 774 9023',
      userStatus: UserStatus.ACTIVE,
      employeeCode: 'EMP-005',
      department: 'Operaciones Comerciales',
      jobTitle: 'Analista de Preventa',
      employeeStatus: EmployeeStatus.ON_LEAVE,
      hireDate: new Date('2024-09-20'),
    },
    {
      email: 'jorge.vargas@crm.local',
      password: 'Ventas1234!',
      firstName: 'Jorge',
      lastName: 'Vargas',
      phone: '+57 300 662 1190',
      userStatus: UserStatus.INACTIVE,
      employeeCode: 'EMP-006',
      department: 'Ventas Corporativas',
      jobTitle: 'Ejecutivo Comercial Junior',
      employeeStatus: EmployeeStatus.INACTIVE,
      hireDate: new Date('2023-11-05'),
    },
  ];

  const userByEmail = new Map<string, string>([[admin.email, admin.id]]);
  const employeeIdByEmail = new Map<string, string>();

  for (const empDef of demoEmployees) {
    const user = await ensureUserWithRole({
      email: empDef.email,
      password: empDef.password,
      firstName: empDef.firstName,
      lastName: empDef.lastName,
      phone: empDef.phone,
      status: empDef.userStatus,
      roleId: employeeRoleId,
      assignedById: admin.id,
    });
    userByEmail.set(user.email, user.id);

    const emp = await prisma.employee.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        employeeCode: empDef.employeeCode,
        department: empDef.department,
        jobTitle: empDef.jobTitle,
        status: empDef.employeeStatus,
        hireDate: empDef.hireDate,
      },
    });
    employeeIdByEmail.set(user.email, emp.id);
  }

  // Additional Admin, Client portal accounts, and non-active users for full pagination & filters
  const extraUsers: Array<{
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: UserStatus;
    roleId: string;
  }> = [
    {
      email: 'laura.admin@crm.local',
      password: 'Admin1234!',
      firstName: 'Laura',
      lastName: 'Pineda',
      phone: '+57 315 881 2004',
      status: UserStatus.ACTIVE,
      roleId: adminRoleId,
    },
    {
      email: 'elena.restrepo@aurumfintech.co',
      password: 'Cliente1234!',
      firstName: 'Elena',
      lastName: 'Restrepo',
      phone: '+57 301 540 9912',
      status: UserStatus.ACTIVE,
      roleId: clientRoleId,
    },
    {
      email: 's.ospina@meridianocloud.io',
      password: 'Cliente1234!',
      firstName: 'Santiago',
      lastName: 'Ospina',
      phone: '+57 318 220 7741',
      status: UserStatus.ACTIVE,
      roleId: clientRoleId,
    },
    {
      email: 'm.silva@bionovamed.co',
      password: 'Cliente1234!',
      firstName: 'Mariana',
      lastName: 'Silva',
      phone: '+57 302 918 4401',
      status: UserStatus.ACTIVE,
      roleId: clientRoleId,
    },
    {
      email: 'r.paredes@constructoraaltitud.com',
      password: 'Cliente1234!',
      firstName: 'Ricardo',
      lastName: 'Paredes',
      phone: '+57 317 650 3214',
      status: UserStatus.ACTIVE,
      roleId: clientRoleId,
    },
    {
      email: 'cuenta.suspendida@crm.local',
      password: 'Cliente1234!',
      firstName: 'Héctor',
      lastName: 'Ríos',
      phone: '+57 310 311 4908',
      status: UserStatus.SUSPENDED,
      roleId: clientRoleId,
    },
    {
      email: 'ex.cliente@crm.local',
      password: 'Cliente1234!',
      firstName: 'Natalia',
      lastName: 'Cano',
      phone: '+57 313 900 1284',
      status: UserStatus.INACTIVE,
      roleId: clientRoleId,
    },
  ];

  for (const extra of extraUsers) {
    const user = await ensureUserWithRole({
      ...extra,
      assignedById: admin.id,
    });
    userByEmail.set(user.email, user.id);
  }

  const marcosUserId = userByEmail.get('marcos.ventas@crm.local')!;
  const valeriaUserId = userByEmail.get('valeria.gomez@crm.local')!;
  const diegoUserId = userByEmail.get('diego.torres@crm.local')!;
  const marcosEmpId = employeeIdByEmail.get('marcos.ventas@crm.local')!;
  const valeriaEmpId = employeeIdByEmail.get('valeria.gomez@crm.local')!;
  const diegoEmpId = employeeIdByEmail.get('diego.torres@crm.local')!;

  // 2. Seed realistic LatAm customers (COMPANY + INDIVIDUAL, all 4 statuses, assigned & unassigned)
  const demoCustomers: Array<{
    type: CustomerType;
    companyName?: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    taxId?: string;
    address: string;
    status: CustomerStatus;
    source: string;
    notes?: string;
    portalUserEmail?: string;
    assignedEmployeeEmails: string[];
  }> = [
    {
      type: CustomerType.COMPANY,
      companyName: 'Grupo Aurum Fintech S.A.',
      firstName: 'Elena',
      lastName: 'Restrepo',
      email: 'elena.restrepo@aurumfintech.co',
      phone: '+57 301 540 9912',
      taxId: '901.442.810-3',
      address: 'Cra. 7 #71-21, Torre B, Bogotá',
      status: CustomerStatus.ACTIVE,
      source: 'LinkedIn Enterprise',
      notes: 'Cuenta estratégica con operación en Colombia, Perú y Chile.',
      portalUserEmail: 'elena.restrepo@aurumfintech.co',
      assignedEmployeeEmails: ['marcos.ventas@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Meridiano Cloud & Data S.A.S.',
      firstName: 'Santiago',
      lastName: 'Ospina',
      email: 's.ospina@meridianocloud.io',
      phone: '+57 318 220 7741',
      taxId: '900.812.339-1',
      address: 'Av. El Poblado #14-88, Medellín',
      status: CustomerStatus.ACTIVE,
      source: 'Referido Ejecutivo',
      notes: 'Cliente corporativo con renovación anual automática.',
      portalUserEmail: 's.ospina@meridianocloud.io',
      assignedEmployeeEmails: ['marcos.ventas@crm.local', 'diego.torres@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Solstice Logística Internacional',
      firstName: 'Camila',
      lastName: 'Duarte',
      email: 'cduarte@solsticelogistica.com',
      phone: '+57 310 905 3318',
      taxId: '890.321.554-7',
      address: 'Zona Franca Pacífico, Cali',
      status: CustomerStatus.PROSPECT,
      source: 'Feria Tecnología 2026',
      assignedEmployeeEmails: ['marcos.ventas@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Vértice Salud Digital Ltda.',
      firstName: 'Julián',
      lastName: 'Herrera',
      email: 'jherrera@verticesalud.co',
      phone: '+57 315 612 8890',
      taxId: '901.109.442-5',
      address: 'Calle 93 #13-45, Bogotá',
      status: CustomerStatus.PROSPECT,
      source: 'Sitio Web',
      assignedEmployeeEmails: ['marcos.ventas@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Nova Energía Renovable S.A.',
      firstName: 'Laura',
      lastName: 'Salazar',
      email: 'lsalazar@novaenergia.com',
      phone: '+57 320 441 1902',
      taxId: '900.775.118-2',
      address: 'Vía 40 #73-290, Barranquilla',
      status: CustomerStatus.LEAD,
      source: 'Webinar B2B',
      assignedEmployeeEmails: ['marcos.ventas@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Atlas Manufactura Industrial',
      firstName: 'Diego',
      lastName: 'Cárdenas',
      email: 'dcardenas@atlasindustrial.co',
      phone: '+57 312 778 5520',
      taxId: '890.504.991-8',
      address: 'Parque Industrial Norte, Bucaramanga',
      status: CustomerStatus.ACTIVE,
      source: 'Outbound Comercial',
      assignedEmployeeEmails: ['marcos.ventas@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Banco Horizonte Digital S.A.',
      firstName: 'Andrés',
      lastName: 'Villarreal',
      email: 'avillarreal@bancohorizonte.co',
      phone: '+57 314 902 7701',
      taxId: '860.011.209-4',
      address: 'Calle 72 #10-07, Bogotá',
      status: CustomerStatus.ACTIVE,
      source: 'Licitación Privada',
      notes: 'Requiere revisión de SLA y aprobación de descuento por Dirección.',
      assignedEmployeeEmails: ['marcos.ventas@crm.local', 'valeria.gomez@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'BioNova Laboratorios S.A.S.',
      firstName: 'Mariana',
      lastName: 'Silva',
      email: 'm.silva@bionovamed.co',
      phone: '+57 302 918 4401',
      taxId: '901.650.221-9',
      address: 'Cra. 43A #1-50, Medellín',
      status: CustomerStatus.ACTIVE,
      source: 'Referido Cliente',
      portalUserEmail: 'm.silva@bionovamed.co',
      assignedEmployeeEmails: ['valeria.gomez@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Constructora Altitud S.A.',
      firstName: 'Ricardo',
      lastName: 'Paredes',
      email: 'r.paredes@constructoraaltitud.com',
      phone: '+57 317 650 3214',
      taxId: '890.903.412-0',
      address: 'Av. 6N #25-40, Cali',
      status: CustomerStatus.PROSPECT,
      source: 'Evento Inmobiliario',
      portalUserEmail: 'r.paredes@constructoraaltitud.com',
      assignedEmployeeEmails: ['valeria.gomez@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'AgroTech Cordillera Ltda.',
      firstName: 'Felipe',
      lastName: 'Lozano',
      email: 'flozano@agrotechcordillera.co',
      phone: '+57 315 204 6611',
      taxId: '900.418.773-6',
      address: 'Km 4 Vía Pereira - Cerritos',
      status: CustomerStatus.LEAD,
      source: 'Campaña Google Ads',
      assignedEmployeeEmails: ['valeria.gomez@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Kinetix Retail Omnicanal S.A.S.',
      firstName: 'Daniela',
      lastName: 'Rojas',
      email: 'drojas@kinetixretail.co',
      phone: '+57 311 495 0082',
      taxId: '901.298.610-1',
      address: 'Centro Empresarial Dorado, Bogotá',
      status: CustomerStatus.ACTIVE,
      source: 'Partner Tecnológico',
      assignedEmployeeEmails: ['diego.torres@crm.local'],
    },
    {
      type: CustomerType.INDIVIDUAL,
      firstName: 'Sebastián',
      lastName: 'Mejía',
      email: 'sebastian.mejia@consultoriab2b.co',
      phone: '+57 300 412 8899',
      address: 'Chapinero Alto, Bogotá',
      status: CustomerStatus.PROSPECT,
      source: 'LinkedIn Orgánico',
      notes: 'Consultor independiente interesado en plan SMB para 8 asesores.',
      assignedEmployeeEmails: ['diego.torres@crm.local'],
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Naviera Caribe Express S.A.',
      firstName: 'Mateo',
      lastName: 'Berrío',
      email: 'mberrio@caribeexpress.co',
      phone: '+57 318 773 1450',
      taxId: '800.244.910-5',
      address: 'Manga Calle 25 #21-18, Cartagena',
      status: CustomerStatus.LEAD,
      source: 'Formulario Web',
      notes: 'Cuenta nueva pendiente de asignar a ejecutivo comercial.',
      assignedEmployeeEmails: [], // Unassigned intentionally so Admin can test assignment flow
    },
    {
      type: CustomerType.COMPANY,
      companyName: 'Textiles Andinos Históricos S.A.',
      firstName: 'Gloria',
      lastName: 'Quintero',
      email: 'gquintero@textilesandinos.co',
      phone: '+57 312 301 9920',
      taxId: '890.104.552-3',
      address: 'Itagüí, Antioquia',
      status: CustomerStatus.INACTIVE,
      source: 'Base Histórica',
      notes: 'Contrato finalizado el año anterior; mantener para reactivación futura.',
      assignedEmployeeEmails: [], // Unassigned inactive account
    },
  ];

  const customerByEmail = new Map<string, string>();

  for (const c of demoCustomers) {
    let existing = await prisma.customer.findFirst({
      where: { email: c.email, deletedAt: null },
    });
    const portalUserId = c.portalUserEmail ? userByEmail.get(c.portalUserEmail) : undefined;

    if (!existing) {
      existing = await prisma.customer.create({
        data: {
          userId: portalUserId ?? null,
          type: c.type,
          companyName: c.companyName ?? null,
          firstName: c.firstName,
          lastName: c.lastName,
          email: c.email,
          phone: c.phone,
          taxId: c.taxId ?? null,
          address: c.address,
          status: c.status,
          source: c.source,
          notes: c.notes ?? null,
          createdById: admin.id,
        },
      });
    } else if (portalUserId && !existing.userId) {
      existing = await prisma.customer.update({
        where: { id: existing.id },
        data: { userId: portalUserId },
      });
    }

    customerByEmail.set(c.email, existing.id);

    for (let idx = 0; idx < c.assignedEmployeeEmails.length; idx += 1) {
      const empId = employeeIdByEmail.get(c.assignedEmployeeEmails[idx]);
      if (!empId) continue;

      const existingAssign = await prisma.customerAssignment.findFirst({
        where: { customerId: existing.id, employeeId: empId, unassignedAt: null },
      });
      if (!existingAssign) {
        await prisma.customerAssignment.create({
          data: {
            customerId: existing.id,
            employeeId: empId,
            isPrimary: idx === 0,
            assignedById: admin.id,
          },
        });
      }
    }
  }

  // 3. Seed realistic Opportunities across ALL 6 stages and multiple owners (triggers pagination >10)
  const demoOpportunities: Array<{
    customerEmail: string;
    ownerEmployeeId: string;
    title: string;
    description: string;
    stage: OpportunityStage;
    amount: number;
    probability: number;
    expectedCloseDate?: Date;
    closedAt?: Date;
    lostReason?: string;
  }> = [
    {
      customerEmail: 'lsalazar@novaenergia.com',
      ownerEmployeeId: marcosEmpId,
      title: 'Diagnóstico CRM para 35 ejecutivos comerciales',
      description:
        'Levantamiento inicial de procesos comerciales y migración desde hojas de cálculo.',
      stage: OpportunityStage.NEW,
      amount: 14500,
      probability: 15,
      expectedCloseDate: daysFromNow(45),
    },
    {
      customerEmail: 'jherrera@verticesalud.co',
      ownerEmployeeId: marcosEmpId,
      title: 'Implementación Portal de Clientes Salud B2B',
      description:
        'Integración de portal autoservicio con historial de actividades y notificaciones.',
      stage: OpportunityStage.QUALIFIED,
      amount: 26800,
      probability: 35,
      expectedCloseDate: daysFromNow(30),
    },
    {
      customerEmail: 'cduarte@solsticelogistica.com',
      ownerEmployeeId: marcosEmpId,
      title: 'Licenciamiento Anual CRM + Módulo Analítica',
      description: 'Despliegue para 80 usuarios en operación nacional e internacional.',
      stage: OpportunityStage.PROPOSAL,
      amount: 42000,
      probability: 60,
      expectedCloseDate: daysFromNow(21),
    },
    {
      customerEmail: 'elena.restrepo@aurumfintech.co',
      ownerEmployeeId: marcosEmpId,
      title: 'Expansión Multi-Sede CRM Enterprise',
      description: 'Ampliación de licencias, auditoría avanzada y roles personalizados RBAC.',
      stage: OpportunityStage.NEGOTIATION,
      amount: 54000,
      probability: 80,
      expectedCloseDate: daysFromNow(10),
    },
    {
      customerEmail: 's.ospina@meridianocloud.io',
      ownerEmployeeId: marcosEmpId,
      title: 'Contrato Corporativo Anual CRM Ventas 2026',
      description: 'Suite completa con soporte prioritario y onboarding de equipos.',
      stage: OpportunityStage.WON,
      amount: 68500,
      probability: 100,
      closedAt: hoursAgo(96),
    },
    {
      customerEmail: 'dcardenas@atlasindustrial.co',
      ownerEmployeeId: marcosEmpId,
      title: 'Migración Cartera Industrial 120 cuentas',
      description: 'Consolidación de cartera comercial y automatización de seguimiento.',
      stage: OpportunityStage.WON,
      amount: 39200,
      probability: 100,
      closedAt: hoursAgo(144),
    },
    {
      customerEmail: 'jherrera@verticesalud.co',
      ownerEmployeeId: marcosEmpId,
      title: 'Piloto Módulo Call Center Legacy',
      description: 'Proyecto cancelado por cambio de prioridad tecnológica del cliente.',
      stage: OpportunityStage.LOST,
      amount: 11000,
      probability: 0,
      closedAt: hoursAgo(200),
      lostReason: 'El cliente priorizó actualización de ERP antes de telefonía.',
    },
    {
      customerEmail: 'avillarreal@bancohorizonte.co',
      ownerEmployeeId: marcosEmpId,
      title: 'Despliegue CRM Banca Empresas (150 licencias)',
      description: 'Implementación con auditoría compliance, SSO corporativo y reportes ejecutivos.',
      stage: OpportunityStage.NEGOTIATION,
      amount: 95000,
      probability: 85,
      expectedCloseDate: daysFromNow(7),
    },
    {
      customerEmail: 'm.silva@bionovamed.co',
      ownerEmployeeId: valeriaEmpId,
      title: 'Renovación + Automatización Fuerza Médica',
      description: 'Seguimiento de visitas comerciales y tablero regional de oportunidades.',
      stage: OpportunityStage.WON,
      amount: 46500,
      probability: 100,
      closedAt: hoursAgo(36),
    },
    {
      customerEmail: 'r.paredes@constructoraaltitud.com',
      ownerEmployeeId: valeriaEmpId,
      title: 'Pipeline Inmobiliario Comercial 2026',
      description: 'Gestión de salas de venta, prospectos y asignación automática de asesores.',
      stage: OpportunityStage.PROPOSAL,
      amount: 31500,
      probability: 55,
      expectedCloseDate: daysFromNow(18),
    },
    {
      customerEmail: 'flozano@agrotechcordillera.co',
      ownerEmployeeId: valeriaEmpId,
      title: 'Digitalización Red de Distribuidores AgroTech',
      description: 'Primer acercamiento para unificar cartera de 40 distribuidores regionales.',
      stage: OpportunityStage.NEW,
      amount: 18200,
      probability: 15,
      expectedCloseDate: daysFromNow(50),
    },
    {
      customerEmail: 'drojas@kinetixretail.co',
      ownerEmployeeId: diegoEmpId,
      title: 'Upsell Portal Clientes Omnicanal + Reportes',
      description: 'Expansión de cuentas B2B con métricas de retención y SLA.',
      stage: OpportunityStage.WON,
      amount: 28900,
      probability: 100,
      closedAt: hoursAgo(72),
    },
    {
      customerEmail: 'sebastian.mejia@consultoriab2b.co',
      ownerEmployeeId: diegoEmpId,
      title: 'Licencia Equipo Consultor SMB (10 usuarios)',
      description: 'Plan anual para firma de consultoría comercial.',
      stage: OpportunityStage.QUALIFIED,
      amount: 8400,
      probability: 40,
      expectedCloseDate: daysFromNow(25),
    },
    {
      customerEmail: 'mberrio@caribeexpress.co',
      ownerEmployeeId: valeriaEmpId,
      title: 'Cotización Inicial CRM Logística Portuaria',
      description: 'Solicitud entrante desde formulario web corporativo.',
      stage: OpportunityStage.NEW,
      amount: 22000,
      probability: 10,
      expectedCloseDate: daysFromNow(60),
    },
    {
      customerEmail: 'gquintero@textilesandinos.co',
      ownerEmployeeId: valeriaEmpId,
      title: 'Reactivación Licencia Textil 2026',
      description: 'Propuesta de retorno declinada por recorte presupuestal del semestre.',
      stage: OpportunityStage.LOST,
      amount: 16400,
      probability: 0,
      closedAt: hoursAgo(300),
      lostReason: 'Congelamiento temporal de presupuesto TI.',
    },
  ];

  const oppIdByTitle = new Map<string, string>();
  for (const opp of demoOpportunities) {
    const customerId = customerByEmail.get(opp.customerEmail);
    if (!customerId) continue;

    let existing = await prisma.opportunity.findFirst({
      where: { customerId, title: opp.title },
    });
    if (!existing) {
      existing = await prisma.opportunity.create({
        data: {
          customerId,
          ownerEmployeeId: opp.ownerEmployeeId,
          title: opp.title,
          description: opp.description,
          stage: opp.stage,
          amount: opp.amount,
          currency: 'USD',
          probability: opp.probability,
          expectedCloseDate: opp.expectedCloseDate ?? null,
          closedAt: opp.closedAt ?? null,
          lostReason: opp.lostReason ?? null,
        },
      });
    }
    oppIdByTitle.set(opp.title, existing.id);
  }

  // 4. Seed Tasks assigned directly to admin@crm.local + team tasks (all 4 statuses & priorities)
  const demoTasks: Array<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assignedToUserId: string;
    customerEmail?: string;
    oppTitle?: string;
    dueDate?: Date;
    completedAt?: Date;
  }> = [
    // Tasks assigned directly to admin@crm.local
    {
      title: 'Aprobar descuento corporativo 15% para Banco Horizonte',
      description: 'Revisar margen final del contrato de 150 licencias antes de envío a legal.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.URGENT,
      assignedToUserId: admin.id,
      customerEmail: 'avillarreal@bancohorizonte.co',
      oppTitle: 'Despliegue CRM Banca Empresas (150 licencias)',
      dueDate: daysFromNow(1),
    },
    {
      title: 'Revisar auditoría trimestral de permisos RBAC',
      description: 'Validar que solo perfiles ADMIN tengan acceso a configuración global y auditoría.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      assignedToUserId: admin.id,
      dueDate: daysFromNow(3),
    },
    {
      title: 'Asignar ejecutivo a Naviera Caribe Express',
      description: 'Lead corporativo recibido por web sin responsable comercial asignado.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.HIGH,
      assignedToUserId: admin.id,
      customerEmail: 'mberrio@caribeexpress.co',
      oppTitle: 'Cotización Inicial CRM Logística Portuaria',
      dueDate: daysFromNow(2),
    },
    {
      title: 'Consolidar reporte de cierre comercial para junta directiva',
      description: 'Exportar métricas de conversión, ingresos ganados y pipeline abierto por etapa.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      assignedToUserId: admin.id,
      dueDate: daysFromNow(5),
    },
    {
      title: 'Verificar configuración de moneda base y auto-registro',
      description: 'Parámetros validados en el módulo de configuración global.',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.MEDIUM,
      assignedToUserId: admin.id,
      dueDate: hoursAgo(48),
      completedAt: hoursAgo(24),
    },
    {
      title: 'Migrar conector heredado de notificaciones SMS v1',
      description: 'Cancelado tras estandarizar notificaciones internas y correo SMTP.',
      status: TaskStatus.CANCELLED,
      priority: TaskPriority.LOW,
      assignedToUserId: admin.id,
    },
    // Team tasks (Marcos, Valeria, Diego)
    {
      title: 'Cerrar revisión legal con Grupo Aurum Fintech',
      description: 'Confirmar cláusulas SLA y anexo de seguridad de datos.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      assignedToUserId: marcosUserId,
      customerEmail: 'elena.restrepo@aurumfintech.co',
      oppTitle: 'Expansión Multi-Sede CRM Enterprise',
      dueDate: daysFromNow(2),
    },
    {
      title: 'Enviar demo grabada del panel de reportes a Solstice',
      description: 'Incluir comparativa de conversión y métricas por ejecutivo.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.HIGH,
      assignedToUserId: marcosUserId,
      customerEmail: 'cduarte@solsticelogistica.com',
      oppTitle: 'Licenciamiento Anual CRM + Módulo Analítica',
      dueDate: daysFromNow(4),
    },
    {
      title: 'Agendar sesión técnica de arquitectura con Vértice Salud',
      description: 'Revisar aislamiento anti-IDOR y permisos del portal de clientes.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.MEDIUM,
      assignedToUserId: marcosUserId,
      customerEmail: 'jherrera@verticesalud.co',
      oppTitle: 'Implementación Portal de Clientes Salud B2B',
      dueDate: daysFromNow(6),
    },
    {
      title: 'Kickoff de onboarding completado con Meridiano Cloud',
      description: 'Capacitación realizada a los 4 líderes de cuenta.',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.HIGH,
      assignedToUserId: marcosUserId,
      customerEmail: 's.ospina@meridianocloud.io',
      oppTitle: 'Contrato Corporativo Anual CRM Ventas 2026',
      completedAt: hoursAgo(30),
    },
    {
      title: 'Presentar propuesta económica a Constructora Altitud',
      description: 'Desglose de licencias por sala de ventas y capacitación presencial.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      assignedToUserId: valeriaUserId,
      customerEmail: 'r.paredes@constructoraaltitud.com',
      oppTitle: 'Pipeline Inmobiliario Comercial 2026',
      dueDate: daysFromNow(3),
    },
    {
      title: 'Calificar requerimientos de AgroTech Cordillera',
      description: 'Llamada exploratoria para dimensionar número de distribuidores activos.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.LOW,
      assignedToUserId: valeriaUserId,
      customerEmail: 'flozano@agrotechcordillera.co',
      oppTitle: 'Digitalización Red de Distribuidores AgroTech',
      dueDate: daysFromNow(9),
    },
    {
      title: 'Configurar accesos al portal para BioNova Laboratorios',
      description: 'Habilitación de credenciales y capacitación inicial a dirección médica.',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.MEDIUM,
      assignedToUserId: diegoUserId,
      customerEmail: 'm.silva@bionovamed.co',
      oppTitle: 'Renovación + Automatización Fuerza Médica',
      completedAt: hoursAgo(18),
    },
    {
      title: 'Preparar plan de adopción Q1 para Kinetix Retail',
      description: 'Definir hitos de adopción del equipo comercial y tableros semanales.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.MEDIUM,
      assignedToUserId: diegoUserId,
      customerEmail: 'drojas@kinetixretail.co',
      oppTitle: 'Upsell Portal Clientes Omnicanal + Reportes',
      dueDate: daysFromNow(7),
    },
  ];

  for (const task of demoTasks) {
    const customerId = task.customerEmail ? customerByEmail.get(task.customerEmail) : undefined;
    const existing = await prisma.task.findFirst({
      where: { title: task.title, assignedToUserId: task.assignedToUserId },
    });
    if (!existing) {
      await prisma.task.create({
        data: {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate ?? null,
          completedAt: task.completedAt ?? null,
          assignedToUserId: task.assignedToUserId,
          createdByUserId: admin.id,
          customerId: customerId ?? null,
          opportunityId: task.oppTitle ? (oppIdByTitle.get(task.oppTitle) ?? null) : null,
        },
      });
    }
  }

  // 5. Seed Activities across all 5 types (including interactions performed by admin@crm.local)
  const demoActivities: Array<{
    type: ActivityType;
    subject: string;
    description: string;
    customerEmail: string;
    oppTitle?: string;
    performedByUserId: string;
    isVisibleToClient: boolean;
    occurredAt: Date;
  }> = [
    {
      type: ActivityType.MEETING,
      subject: 'Revisión ejecutiva de términos contractuales con Banco Horizonte',
      description: 'Admin Sistema y Dirección Comercial alinearon cláusulas de SLA 99.95% y auditoría.',
      customerEmail: 'avillarreal@bancohorizonte.co',
      oppTitle: 'Despliegue CRM Banca Empresas (150 licencias)',
      performedByUserId: admin.id,
      isVisibleToClient: true,
      occurredAt: hoursAgo(3),
    },
    {
      type: ActivityType.STATUS_CHANGE,
      subject: 'Aprobación de paso a Negociación en Banco Horizonte',
      description: 'Oportunidad promovida a etapa NEGOTIATION tras validación técnica y de seguridad.',
      customerEmail: 'avillarreal@bancohorizonte.co',
      oppTitle: 'Despliegue CRM Banca Empresas (150 licencias)',
      performedByUserId: admin.id,
      isVisibleToClient: false,
      occurredAt: hoursAgo(6),
    },
    {
      type: ActivityType.NOTE,
      subject: 'Evaluación administrativa de cartera sin asignar',
      description: 'Se revisó el perfil de Naviera Caribe Express para definir asignación a Ventas SMB.',
      customerEmail: 'mberrio@caribeexpress.co',
      performedByUserId: admin.id,
      isVisibleToClient: false,
      occurredAt: hoursAgo(12),
    },
    {
      type: ActivityType.EMAIL,
      subject: 'Bienvenida institucional y confirmación de contrato BioNova',
      description: 'Correo de agradecimiento enviado desde Dirección General tras el cierre ganado.',
      customerEmail: 'm.silva@bionovamed.co',
      oppTitle: 'Renovación + Automatización Fuerza Médica',
      performedByUserId: admin.id,
      isVisibleToClient: true,
      occurredAt: hoursAgo(28),
    },
    {
      type: ActivityType.CALL,
      subject: 'Llamada de seguimiento estratégico con CEO de Meridiano Cloud',
      description: 'Confirmaron satisfacción alta con la implementación y posible expansión en Q3.',
      customerEmail: 's.ospina@meridianocloud.io',
      oppTitle: 'Contrato Corporativo Anual CRM Ventas 2026',
      performedByUserId: admin.id,
      isVisibleToClient: true,
      occurredAt: hoursAgo(42),
    },
    {
      type: ActivityType.MEETING,
      subject: 'Comité ejecutivo de cierre con CFO de Aurum Fintech',
      description: 'Aprobación preliminar del presupuesto Q1; pendiente firma final.',
      customerEmail: 'elena.restrepo@aurumfintech.co',
      oppTitle: 'Expansión Multi-Sede CRM Enterprise',
      performedByUserId: marcosUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(18),
    },
    {
      type: ActivityType.CALL,
      subject: 'Llamada de descubrimiento con directora de operaciones Solstice',
      description: 'Validaron necesidad de control de cartera por ejecutivo.',
      customerEmail: 'cduarte@solsticelogistica.com',
      oppTitle: 'Licenciamiento Anual CRM + Módulo Analítica',
      performedByUserId: marcosUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(32),
    },
    {
      type: ActivityType.NOTE,
      subject: 'Nota interna: margen aprobado para negociación Aurum',
      description: 'Dirección autorizó 8% de descuento por pago anual anticipado.',
      customerEmail: 'elena.restrepo@aurumfintech.co',
      oppTitle: 'Expansión Multi-Sede CRM Enterprise',
      performedByUserId: marcosUserId,
      isVisibleToClient: false,
      occurredAt: hoursAgo(38),
    },
    {
      type: ActivityType.EMAIL,
      subject: 'Envío de cronograma de despliegue a Meridiano Cloud',
      description: 'Se compartió plan de 4 semanas y checklist de migración.',
      customerEmail: 's.ospina@meridianocloud.io',
      oppTitle: 'Contrato Corporativo Anual CRM Ventas 2026',
      performedByUserId: marcosUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(60),
    },
    {
      type: ActivityType.MEETING,
      subject: 'Demo en vivo del Portal de Clientes con Vértice Salud',
      description: 'Excelente recepción del diseño oscuro y control de visibilidad.',
      customerEmail: 'jherrera@verticesalud.co',
      oppTitle: 'Implementación Portal de Clientes Salud B2B',
      performedByUserId: marcosUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(75),
    },
    {
      type: ActivityType.EMAIL,
      subject: 'Propuesta económica detallada enviada a Constructora Altitud',
      description: 'Se adjuntó comparativa de planes y tiempos de puesta en marcha.',
      customerEmail: 'r.paredes@constructoraaltitud.com',
      oppTitle: 'Pipeline Inmobiliario Comercial 2026',
      performedByUserId: valeriaUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(22),
    },
    {
      type: ActivityType.STATUS_CHANGE,
      subject: 'Cierre ganado registrado en Kinetix Retail Omnicanal',
      description: 'Contrato firmado por $28,900 USD y transferido a Customer Success.',
      customerEmail: 'drojas@kinetixretail.co',
      oppTitle: 'Upsell Portal Clientes Omnicanal + Reportes',
      performedByUserId: diegoUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(70),
    },
    {
      type: ActivityType.CALL,
      subject: 'Sesión de levantamiento comercial con Sebastián Mejía',
      description: 'Revisamos flujo de tareas, pipeline y reportes exportables en CSV.',
      customerEmail: 'sebastian.mejia@consultoriab2b.co',
      oppTitle: 'Licencia Equipo Consultor SMB (10 usuarios)',
      performedByUserId: diegoUserId,
      isVisibleToClient: true,
      occurredAt: hoursAgo(50),
    },
  ];

  for (const act of demoActivities) {
    const customerId = customerByEmail.get(act.customerEmail);
    if (!customerId) continue;
    const existing = await prisma.activity.findFirst({
      where: { customerId, subject: act.subject },
    });
    if (!existing) {
      await prisma.activity.create({
        data: {
          type: act.type,
          subject: act.subject,
          description: act.description,
          occurredAt: act.occurredAt,
          customerId,
          opportunityId: act.oppTitle ? (oppIdByTitle.get(act.oppTitle) ?? null) : null,
          performedByUserId: act.performedByUserId,
          isVisibleToClient: act.isVisibleToClient,
        },
      });
    }
  }

  // 6. Seed rich Notifications for admin@crm.local (unread & read) and team
  const demoNotifications: Array<{
    recipientUserId: string;
    type: string;
    title: string;
    message: string;
    entityType: string | null;
    entityId: string | null;
    isRead?: boolean;
    readAt?: Date;
    createdAt: Date;
  }> = [
    {
      recipientUserId: admin.id,
      type: 'TASK_ASSIGNED',
      title: 'Aprobación urgente requerida: Banco Horizonte ($95,000 USD)',
      message:
        'Marcos Ramírez solicitó autorización administrativa para aplicar descuento corporativo del 15%.',
      entityType: 'Opportunity',
      entityId: oppIdByTitle.get('Despliegue CRM Banca Empresas (150 licencias)') ?? null,
      isRead: false,
      createdAt: hoursAgo(1),
    },
    {
      recipientUserId: admin.id,
      type: 'SECURITY_ALERT',
      title: 'Alerta de seguridad: múltiples intentos fallidos de acceso',
      message:
        'Se detectaron intentos fallidos de inicio de sesión para cuenta.suspendida@crm.local. Revisa Auditoría.',
      entityType: 'Auth',
      entityId: userByEmail.get('cuenta.suspendida@crm.local') ?? null,
      isRead: false,
      createdAt: hoursAgo(2),
    },
    {
      recipientUserId: admin.id,
      type: 'CUSTOMER_UNASSIGNED',
      title: 'Nuevo lead sin responsable: Naviera Caribe Express S.A.',
      message:
        'El cliente ingresó desde el formulario web y espera asignación a un ejecutivo comercial.',
      entityType: 'Customer',
      entityId: customerByEmail.get('mberrio@caribeexpress.co') ?? null,
      isRead: false,
      createdAt: hoursAgo(4),
    },
    {
      recipientUserId: admin.id,
      type: 'DEAL_WON',
      title: 'Oportunidad ganada: BioNova Laboratorios ($46,500 USD)',
      message:
        'Valeria Gómez cerró exitosamente el contrato de Renovación + Automatización Fuerza Médica.',
      entityType: 'Opportunity',
      entityId: oppIdByTitle.get('Renovación + Automatización Fuerza Médica') ?? null,
      isRead: false,
      createdAt: hoursAgo(8),
    },
    {
      recipientUserId: admin.id,
      type: 'EMPLOYEE_STATUS',
      title: 'Cambio de estado laboral: Paula Morales (EMP-005)',
      message: 'El perfil laboral de Operaciones Comerciales pasó a estado Licencia / Vacaciones.',
      entityType: 'Employee',
      entityId: employeeIdByEmail.get('paula.morales@crm.local') ?? null,
      isRead: false,
      createdAt: hoursAgo(14),
    },
    {
      recipientUserId: admin.id,
      type: 'SYSTEM_ALERT',
      title: 'Resumen comercial actualizado',
      message:
        'El pipeline global supera los $310,000 USD abiertos y registra $183,100 USD en ventas ganadas.',
      entityType: 'Opportunity',
      entityId: null,
      isRead: true,
      readAt: hoursAgo(20),
      createdAt: hoursAgo(26),
    },
    {
      recipientUserId: admin.id,
      type: 'RBAC_REVIEW',
      title: 'Revisión trimestral de roles y permisos programada',
      message: 'Recuerda verificar los permisos asignados a los perfiles Administrador, Empleado y Cliente.',
      entityType: 'Role',
      entityId: adminRoleId,
      isRead: true,
      readAt: hoursAgo(30),
      createdAt: hoursAgo(48),
    },
    {
      recipientUserId: marcosUserId,
      type: 'CUSTOMER_ASSIGNED',
      title: 'Nueva cuenta asignada: Grupo Aurum Fintech S.A.',
      message: 'Has sido designado como Director Comercial responsable de la cuenta.',
      entityType: 'Customer',
      entityId: customerByEmail.get('elena.restrepo@aurumfintech.co') ?? null,
      isRead: false,
      createdAt: hoursAgo(12),
    },
    {
      recipientUserId: marcosUserId,
      type: 'TASK_ASSIGNED',
      title: 'Tarea urgente: Revisión legal Aurum Fintech',
      message: 'Admin Sistema marcó como urgente el cierre del anexo de seguridad.',
      entityType: 'Task',
      entityId: null,
      isRead: false,
      createdAt: hoursAgo(10),
    },
  ];

  for (const n of demoNotifications) {
    const existing = await prisma.notification.findFirst({
      where: { recipientUserId: n.recipientUserId, title: n.title },
    });
    if (!existing) {
      await prisma.notification.create({
        data: {
          recipientUserId: n.recipientUserId,
          type: n.type,
          title: n.title,
          message: n.message,
          entityType: n.entityType,
          entityId: n.entityId,
          isRead: n.isRead ?? false,
          readAt: n.readAt ?? null,
          createdAt: n.createdAt,
        },
      });
    }
  }

  // 7. Seed realistic Audit Logs (covers all 7 entityType filters + recent 24h KPI + danger badges)
  const currencySetting = await prisma.systemSetting.findUnique({
    where: { key: 'default_currency' },
  });

  const demoAuditLogs: Array<{
    id: string;
    actorUserId: string | null;
    action: string;
    entityType: string;
    entityId: string | null;
    previousData?: Record<string, unknown>;
    newData?: Record<string, unknown>;
    ipAddress: string;
    userAgent: string;
    createdAt: Date;
  }> = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      actorUserId: admin.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'Auth',
      entityId: admin.id,
      newData: { email: admin.email, role: 'ADMIN' },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(1),
    },
    {
      id: '00000000-0000-4000-8000-000000000002',
      actorUserId: userByEmail.get('cuenta.suspendida@crm.local') ?? null,
      action: 'LOGIN_FAILED',
      entityType: 'Auth',
      entityId: userByEmail.get('cuenta.suspendida@crm.local') ?? null,
      newData: { email: 'cuenta.suspendida@crm.local', reason: 'account_suspended' },
      ipAddress: '181.53.90.204',
      userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile Safari/537.36',
      createdAt: hoursAgo(2),
    },
    {
      id: '00000000-0000-4000-8000-000000000003',
      actorUserId: admin.id,
      action: 'OPPORTUNITY_UPDATED',
      entityType: 'Opportunity',
      entityId: oppIdByTitle.get('Despliegue CRM Banca Empresas (150 licencias)') ?? null,
      previousData: { stage: 'PROPOSAL', probability: 60 },
      newData: { stage: 'NEGOTIATION', probability: 85, amount: 95000 },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(3),
    },
    {
      id: '00000000-0000-4000-8000-000000000004',
      actorUserId: admin.id,
      action: 'CUSTOMER_ASSIGNED',
      entityType: 'Customer',
      entityId: customerByEmail.get('avillarreal@bancohorizonte.co') ?? null,
      newData: { employeeCode: 'EMP-002', isPrimary: true },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(5),
    },
    {
      id: '00000000-0000-4000-8000-000000000005',
      actorUserId: valeriaUserId,
      action: 'OPPORTUNITY_UPDATED',
      entityType: 'Opportunity',
      entityId: oppIdByTitle.get('Renovación + Automatización Fuerza Médica') ?? null,
      previousData: { stage: 'NEGOTIATION' },
      newData: { stage: 'WON', amount: 46500 },
      ipAddress: '186.84.21.77',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) Chrome/133.0',
      createdAt: hoursAgo(8),
    },
    {
      id: '00000000-0000-4000-8000-000000000006',
      actorUserId: null,
      action: 'LOGIN_FAILED',
      entityType: 'Auth',
      entityId: null,
      newData: { email: 'intruder@external.test', reason: 'invalid_credentials' },
      ipAddress: '45.142.193.12',
      userAgent: 'curl/8.4.0',
      createdAt: hoursAgo(10),
    },
    {
      id: '00000000-0000-4000-8000-000000000007',
      actorUserId: admin.id,
      action: 'EMPLOYEE_UPDATED',
      entityType: 'Employee',
      entityId: employeeIdByEmail.get('paula.morales@crm.local') ?? null,
      previousData: { status: 'ACTIVE' },
      newData: { status: 'ON_LEAVE', department: 'Operaciones Comerciales' },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(14),
    },
    {
      id: '00000000-0000-4000-8000-000000000008',
      actorUserId: admin.id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: userByEmail.get('cuenta.suspendida@crm.local') ?? null,
      previousData: { status: 'ACTIVE' },
      newData: { status: 'SUSPENDED', sessionsRevoked: true },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(16),
    },
    {
      id: '00000000-0000-4000-8000-000000000009',
      actorUserId: admin.id,
      action: 'SETTING_UPDATED',
      entityType: 'SystemSetting',
      entityId: currencySetting?.id ?? null,
      previousData: { key: 'default_currency', value: 'COP' },
      newData: { key: 'default_currency', value: 'USD' },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(19),
    },
    {
      id: '00000000-0000-4000-8000-000000000010',
      actorUserId: admin.id,
      action: 'CUSTOMER_CREATED',
      entityType: 'Customer',
      entityId: customerByEmail.get('mberrio@caribeexpress.co') ?? null,
      newData: { companyName: 'Naviera Caribe Express S.A.', status: 'LEAD' },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(22),
    },
    {
      id: '00000000-0000-4000-8000-000000000011',
      actorUserId: marcosUserId,
      action: 'REFRESH_TOKEN_REUSE_DETECTED',
      entityType: 'Auth',
      entityId: marcosUserId,
      newData: { reason: 'revoked_family_detected', actionTaken: 'family_revoked' },
      ipAddress: '190.85.14.92',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/132.0',
      createdAt: hoursAgo(30),
    },
    {
      id: '00000000-0000-4000-8000-000000000012',
      actorUserId: admin.id,
      action: 'ROLE_PERMISSIONS_UPDATED',
      entityType: 'Role',
      entityId: employeeRoleId,
      newData: { roleCode: 'EMPLOYEE', verifiedBy: 'admin@crm.local' },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(36),
    },
    {
      id: '00000000-0000-4000-8000-000000000013',
      actorUserId: admin.id,
      action: 'EMPLOYEE_CREATED',
      entityType: 'Employee',
      entityId: employeeIdByEmail.get('diego.torres@crm.local') ?? null,
      newData: { employeeCode: 'EMP-004', department: 'Customer Success' },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(48),
    },
    {
      id: '00000000-0000-4000-8000-000000000014',
      actorUserId: admin.id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: userByEmail.get('laura.admin@crm.local') ?? null,
      newData: { email: 'laura.admin@crm.local', roles: ['ADMIN'] },
      ipAddress: '190.24.112.18',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(60),
    },
    {
      id: '00000000-0000-4000-8000-000000000015',
      actorUserId: diegoUserId,
      action: 'OPPORTUNITY_CREATED',
      entityType: 'Opportunity',
      entityId: oppIdByTitle.get('Upsell Portal Clientes Omnicanal + Reportes') ?? null,
      newData: { title: 'Upsell Portal Clientes Omnicanal + Reportes', amount: 28900 },
      ipAddress: '186.102.45.19',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/133.0',
      createdAt: hoursAgo(74),
    },
    {
      id: '00000000-0000-4000-8000-000000000016',
      actorUserId: userByEmail.get('m.silva@bionovamed.co') ?? null,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: userByEmail.get('m.silva@bionovamed.co') ?? null,
      newData: { email: 'm.silva@bionovamed.co', role: 'CLIENT' },
      ipAddress: '201.184.66.41',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) Safari/605.1.15',
      createdAt: hoursAgo(84),
    },
  ];

  for (const log of demoAuditLogs) {
    const existing = await prisma.auditLog.findUnique({ where: { id: log.id } });
    if (!existing) {
      await prisma.auditLog.create({
        data: {
          id: log.id,
          actorUserId: log.actorUserId,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          previousData: log.previousData as object | undefined,
          newData: log.newData as object | undefined,
          ipAddress: log.ipAddress,
          userAgent: log.userAgent,
          createdAt: log.createdAt,
        },
      });
    }
  }

  // Also enrich cliente@crm.local (Andes Tech) with 2 more client-visible updates when present
  const andesCustomer = await prisma.customer.findFirst({
    where: { email: 'cliente@crm.local', deletedAt: null },
  });
  const sofiaUser = await prisma.user.findUnique({ where: { email: 'empleado@crm.local' } });
  if (andesCustomer && sofiaUser) {
    const extraClientActs = [
      {
        type: ActivityType.EMAIL,
        subject: 'Entrega de propuesta comercial actualizada 2026',
        description: 'Incluye licencias Enterprise, SLA 99.9% y capacitación incluida.',
      },
      {
        type: ActivityType.CALL,
        subject: 'Seguimiento de satisfacción mensual',
        description: 'El equipo reportó adopción del 94% en las primeras dos semanas.',
      },
    ];
    for (const act of extraClientActs) {
      const existing = await prisma.activity.findFirst({
        where: { customerId: andesCustomer.id, subject: act.subject },
      });
      if (!existing) {
        await prisma.activity.create({
          data: {
            type: act.type,
            subject: act.subject,
            description: act.description,
            customerId: andesCustomer.id,
            performedByUserId: sofiaUser.id,
            isVisibleToClient: true,
          },
        });
      }
    }
  }

  const [users, employees, customers, opportunities, tasks, activities, notifications, auditLogs] =
    await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.employee.count(),
      prisma.customer.count({ where: { deletedAt: null } }),
      prisma.opportunity.count(),
      prisma.task.count(),
      prisma.activity.count(),
      prisma.notification.count(),
      prisma.auditLog.count(),
    ]);

  console.log('Realistic demo data seeded successfully:', {
    users,
    employees,
    customers,
    opportunities,
    tasks,
    activities,
    notifications,
    auditLogs,
  });
}

seedDemoData()
  .catch((error: unknown) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
