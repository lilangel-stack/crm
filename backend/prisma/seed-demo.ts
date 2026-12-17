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
import { SYSTEM_ROLES } from '../src/common/constants/permissions.constant';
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

async function seedDemoData(): Promise<void> {
  // Ensure base RBAC, settings, and core accounts exist first
  await seedDatabase(prisma);

  const admin = await prisma.user.findUniqueOrThrow({ where: { email: 'admin@crm.local' } });
  const employeeRole = await prisma.role.findUniqueOrThrow({
    where: { code: SYSTEM_ROLES.EMPLOYEE },
  });

  // 1. Create realistic Senior Sales Executive: marcos.ventas@crm.local / Ventas1234!
  let marcosUser = await prisma.user.findUnique({ where: { email: 'marcos.ventas@crm.local' } });
  if (!marcosUser) {
    marcosUser = await prisma.user.create({
      data: {
        email: 'marcos.ventas@crm.local',
        passwordHash: await hashPassword('Ventas1234!'),
        firstName: 'Marcos',
        lastName: 'Ramírez',
        phone: '+57 314 820 4410',
        status: UserStatus.ACTIVE,
      },
    });
  }

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: marcosUser.id, roleId: employeeRole.id } },
    update: {},
    create: { userId: marcosUser.id, roleId: employeeRole.id },
  });

  const marcosEmp = await prisma.employee.upsert({
    where: { userId: marcosUser.id },
    update: {},
    create: {
      userId: marcosUser.id,
      employeeCode: 'EMP-002',
      department: 'Ventas Enterprise',
      jobTitle: 'Director Comercial',
      status: EmployeeStatus.ACTIVE,
    },
  });

  // 2. Seed realistic LatAm enterprise customers assigned to Marcos
  const demoCustomers = [
    {
      companyName: 'Grupo Aurum Fintech S.A.',
      firstName: 'Elena',
      lastName: 'Restrepo',
      email: 'elena.restrepo@aurumfintech.co',
      phone: '+57 301 540 9912',
      address: 'Cra. 7 #71-21, Torre B, Bogotá',
      status: CustomerStatus.ACTIVE,
      source: 'LinkedIn Enterprise',
    },
    {
      companyName: 'Meridiano Cloud & Data S.A.S.',
      firstName: 'Santiago',
      lastName: 'Ospina',
      email: 's.ospina@meridianocloud.io',
      phone: '+57 318 220 7741',
      address: 'Av. El Poblado #14-88, Medellín',
      status: CustomerStatus.ACTIVE,
      source: 'Referido Ejecutivo',
    },
    {
      companyName: 'Solstice Logística Internacional',
      firstName: 'Camila',
      lastName: 'Duarte',
      email: 'cduarte@solsticelogistica.com',
      phone: '+57 310 905 3318',
      address: 'Zona Franca Pacífico, Cali',
      status: CustomerStatus.PROSPECT,
      source: 'Feria Tecnología 2026',
    },
    {
      companyName: 'Vértice Salud Digital Ltda.',
      firstName: 'Julián',
      lastName: 'Herrera',
      email: 'jherrera@verticesalud.co',
      phone: '+57 315 612 8890',
      address: 'Calle 93 #13-45, Bogotá',
      status: CustomerStatus.PROSPECT,
      source: 'Sitio Web',
    },
    {
      companyName: 'Nova Energía Renovable S.A.',
      firstName: 'Laura',
      lastName: 'Salazar',
      email: 'lsalazar@novaenergia.com',
      phone: '+57 320 441 1902',
      address: 'Vía 40 #73-290, Barranquilla',
      status: CustomerStatus.LEAD,
      source: 'Webinar B2B',
    },
    {
      companyName: 'Atlas Manufactura Industrial',
      firstName: 'Diego',
      lastName: 'Cárdenas',
      email: 'dcardenas@atlasindustrial.co',
      phone: '+57 312 778 5520',
      address: 'Parque Industrial Norte, Bucaramanga',
      status: CustomerStatus.ACTIVE,
      source: 'Outbound Comercial',
    },
  ];

  const customerByEmail = new Map<string, string>();

  for (const c of demoCustomers) {
    let existing = await prisma.customer.findFirst({
      where: { email: c.email, deletedAt: null },
    });
    if (!existing) {
      existing = await prisma.customer.create({
        data: {
          type: CustomerType.COMPANY,
          companyName: c.companyName,
          firstName: c.firstName,
          lastName: c.lastName,
          email: c.email,
          phone: c.phone,
          address: c.address,
          status: c.status,
          source: c.source,
          createdById: admin.id,
        },
      });
    }
    customerByEmail.set(c.email, existing.id);

    const existingAssign = await prisma.customerAssignment.findFirst({
      where: { customerId: existing.id, employeeId: marcosEmp.id, unassignedAt: null },
    });
    if (!existingAssign) {
      await prisma.customerAssignment.create({
        data: {
          customerId: existing.id,
          employeeId: marcosEmp.id,
          isPrimary: true,
          assignedById: admin.id,
        },
      });
    }
  }

  // 3. Seed realistic Opportunities across ALL 6 stages
  const demoOpportunities = [
    {
      customerEmail: 'lsalazar@novaenergia.com',
      title: 'Diagnóstico CRM para 35 ejecutivos comerciales',
      description:
        'Levantamiento inicial de procesos comerciales y migración desde hojas de cálculo.',
      stage: OpportunityStage.NEW,
      amount: 14500,
      probability: 15,
    },
    {
      customerEmail: 'jherrera@verticesalud.co',
      title: 'Implementación Portal de Clientes Salud B2B',
      description:
        'Integración de portal autoservicio con historial de actividades y notificaciones.',
      stage: OpportunityStage.QUALIFIED,
      amount: 26800,
      probability: 35,
    },
    {
      customerEmail: 'cduarte@solsticelogistica.com',
      title: 'Licenciamiento Anual CRM + Módulo Analítica',
      description: 'Despliegue para 80 usuarios en operación nacional e internacional.',
      stage: OpportunityStage.PROPOSAL,
      amount: 42000,
      probability: 60,
    },
    {
      customerEmail: 'elena.restrepo@aurumfintech.co',
      title: 'Expansión Multi-Sede CRM Enterprise',
      description: 'Ampliación de licencias, auditoría avanzada y roles personalizados RBAC.',
      stage: OpportunityStage.NEGOTIATION,
      amount: 54000,
      probability: 80,
    },
    {
      customerEmail: 's.ospina@meridianocloud.io',
      title: 'Contrato Corporativo Anual CRM Ventas 2026',
      description: 'Suite completa con soporte prioritario y onboarding de equipos.',
      stage: OpportunityStage.WON,
      amount: 68500,
      probability: 100,
    },
    {
      customerEmail: 'dcardenas@atlasindustrial.co',
      title: 'Migración Cartera Industrial 120 cuentas',
      description: 'Consolidación de cartera comercial y automatización de seguimiento.',
      stage: OpportunityStage.WON,
      amount: 39200,
      probability: 100,
    },
    {
      customerEmail: 'jherrera@verticesalud.co',
      title: 'Piloto Módulo Call Center Legacy',
      description: 'Proyecto cancelado por cambio de prioridad tecnológica del cliente.',
      stage: OpportunityStage.LOST,
      amount: 11000,
      probability: 0,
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
          ownerEmployeeId: marcosEmp.id,
          title: opp.title,
          description: opp.description,
          stage: opp.stage,
          amount: opp.amount,
          currency: 'USD',
          probability: opp.probability,
        },
      });
    }
    oppIdByTitle.set(opp.title, existing.id);
  }

  // 4. Seed realistic Tasks for Marcos
  const demoTasks = [
    {
      title: 'Cerrar revisión legal con Grupo Aurum Fintech',
      description: 'Confirmar cláusulas SLA y anexo de seguridad de datos.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      customerEmail: 'elena.restrepo@aurumfintech.co',
      oppTitle: 'Expansión Multi-Sede CRM Enterprise',
    },
    {
      title: 'Enviar demo grabada del panel de reportes a Solstice',
      description: 'Incluir comparativa de conversión y métricas por ejecutivo.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.HIGH,
      customerEmail: 'cduarte@solsticelogistica.com',
      oppTitle: 'Licenciamiento Anual CRM + Módulo Analítica',
    },
    {
      title: 'Agendar sesión técnica de arquitectura con Vértice Salud',
      description: 'Revisar aislamiento anti-IDOR y permisos del portal de clientes.',
      status: TaskStatus.PENDING,
      priority: TaskPriority.MEDIUM,
      customerEmail: 'jherrera@verticesalud.co',
      oppTitle: 'Implementación Portal de Clientes Salud B2B',
    },
    {
      title: 'Kickoff de onboarding completado con Meridiano Cloud',
      description: 'Capacitación realizada a los 4 líderes de cuenta.',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.HIGH,
      customerEmail: 's.ospina@meridianocloud.io',
      oppTitle: 'Contrato Corporativo Anual CRM Ventas 2026',
    },
  ];

  for (const task of demoTasks) {
    const customerId = customerByEmail.get(task.customerEmail);
    const existing = await prisma.task.findFirst({
      where: { title: task.title, assignedToUserId: marcosUser.id },
    });
    if (!existing) {
      await prisma.task.create({
        data: {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignedToUserId: marcosUser.id,
          createdByUserId: admin.id,
          customerId,
          opportunityId: oppIdByTitle.get(task.oppTitle),
        },
      });
    }
  }

  // 5. Seed realistic Activities (both client-visible and internal)
  const demoActivities = [
    {
      type: ActivityType.MEETING,
      subject: 'Comité ejecutivo de cierre con CFO de Aurum Fintech',
      description: 'Aprobación preliminar del presupuesto Q1; pendiente firma final.',
      customerEmail: 'elena.restrepo@aurumfintech.co',
      isVisibleToClient: true,
    },
    {
      type: ActivityType.CALL,
      subject: 'Llamada de descubrimiento con directora de operaciones Solstice',
      description: 'Validaron necesidad de control de cartera por ejecutivo.',
      customerEmail: 'cduarte@solsticelogistica.com',
      isVisibleToClient: true,
    },
    {
      type: ActivityType.NOTE,
      subject: 'Nota interna: margen aprobado para negociación Aurum',
      description: 'Dirección autorizó 8% de descuento por pago anual anticipado.',
      customerEmail: 'elena.restrepo@aurumfintech.co',
      isVisibleToClient: false,
    },
    {
      type: ActivityType.EMAIL,
      subject: 'Envío de cronograma de despliegue a Meridiano Cloud',
      description: 'Se compartió plan de 4 semanas y checklist de migración.',
      customerEmail: 's.ospina@meridianocloud.io',
      isVisibleToClient: true,
    },
    {
      type: ActivityType.MEETING,
      subject: 'Demo en vivo del Portal de Clientes con Vértice Salud',
      description: 'Excelente recepción del diseño oscuro y control de visibilidad.',
      customerEmail: 'jherrera@verticesalud.co',
      isVisibleToClient: true,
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
          customerId,
          performedByUserId: marcosUser.id,
          isVisibleToClient: act.isVisibleToClient,
        },
      });
    }
  }

  // 6. Seed unread Notifications for Marcos and Admin
  const demoNotifications = [
    {
      recipientUserId: marcosUser.id,
      type: 'CUSTOMER_ASSIGNED',
      title: 'Nueva cuenta asignada: Grupo Aurum Fintech S.A.',
      message: 'Has sido designado como Director Comercial responsable de la cuenta.',
      entityType: 'Customer',
      entityId: customerByEmail.get('elena.restrepo@aurumfintech.co') ?? null,
    },
    {
      recipientUserId: marcosUser.id,
      type: 'TASK_ASSIGNED',
      title: 'Tarea urgente: Revisión legal Aurum Fintech',
      message: 'Admin Sistema marcó como urgente el cierre del anexo de seguridad.',
      entityType: 'Task',
      entityId: null,
    },
    {
      recipientUserId: admin.id,
      type: 'SYSTEM_ALERT',
      title: 'Resumen comercial actualizado',
      message: 'Se han registrado 2 oportunidades ganadas por un total de $107,700 USD.',
      entityType: 'Opportunity',
      entityId: null,
    },
  ];

  for (const n of demoNotifications) {
    const existing = await prisma.notification.findFirst({
      where: { recipientUserId: n.recipientUserId, title: n.title },
    });
    if (!existing) {
      await prisma.notification.create({ data: n });
    }
  }

  // Also enrich cliente@crm.local (Andes Tech) with 2 more client-visible updates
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

  const [users, employees, customers, opportunities, tasks, activities, notifications] =
    await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.employee.count(),
      prisma.customer.count({ where: { deletedAt: null } }),
      prisma.opportunity.count(),
      prisma.task.count(),
      prisma.activity.count(),
      prisma.notification.count(),
    ]);

  console.log('Realistic demo data seeded successfully:', {
    users,
    employees,
    customers,
    opportunities,
    tasks,
    activities,
    notifications,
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
