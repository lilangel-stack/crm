import { Injectable } from '@nestjs/common';
import {
  EmployeeStatus,
  OpportunityStage,
  type Prisma,
  TaskStatus,
  UserStatus,
} from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type { ReportsRepository } from '../domain/reports.repository';
import type {
  AdminDashboardData,
  ClientDashboardData,
  EmployeeDashboardData,
  ReportsOverviewData,
  StageBreakdownItem,
} from '../domain/reports.types';

const ALL_STAGES: OpportunityStage[] = [
  OpportunityStage.NEW,
  OpportunityStage.QUALIFIED,
  OpportunityStage.PROPOSAL,
  OpportunityStage.NEGOTIATION,
  OpportunityStage.WON,
  OpportunityStage.LOST,
];

function buildStageBreakdown(
  grouped: Array<{
    stage: OpportunityStage;
    _count: { _all: number };
    _sum: { amount: Prisma.Decimal | null };
  }>,
): StageBreakdownItem[] {
  const map = new Map(
    grouped.map((row) => [
      row.stage,
      { count: row._count._all, totalAmount: Number(row._sum.amount ?? 0) },
    ]),
  );

  return ALL_STAGES.map((stage) => {
    const entry = map.get(stage);
    return {
      stage,
      count: entry?.count ?? 0,
      totalAmount: entry?.totalAmount ?? 0,
    };
  });
}

@Injectable()
export class PrismaReportsRepository implements ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findEmployeeIdByUserId(userId: string): Promise<string | null> {
    const emp = await this.prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });
    return emp?.id ?? null;
  }

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [
      activeUsers,
      activeEmployees,
      totalCustomers,
      pendingTasks,
      auditEventsLast24h,
      oppGrouped,
      recentAuditRows,
    ] = await Promise.all([
      this.prisma.user.count({ where: { status: UserStatus.ACTIVE, deletedAt: null } }),
      this.prisma.employee.count({ where: { status: EmployeeStatus.ACTIVE } }),
      this.prisma.customer.count({ where: { deletedAt: null } }),
      this.prisma.task.count({
        where: { status: { in: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS] } },
      }),
      this.prisma.auditLog.count({ where: { createdAt: { gte: since24h } } }),
      this.prisma.opportunity.groupBy({
        by: ['stage'],
        where: { customer: { deletedAt: null } },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          actor: { select: { email: true } },
        },
      }),
    ]);

    const opportunitiesByStage = buildStageBreakdown(oppGrouped);
    const openPipelineAmount = opportunitiesByStage
      .filter((s) => s.stage !== OpportunityStage.WON && s.stage !== OpportunityStage.LOST)
      .reduce((acc, s) => acc + s.totalAmount, 0);
    const wonAmount =
      opportunitiesByStage.find((s) => s.stage === OpportunityStage.WON)?.totalAmount ?? 0;

    return {
      kpis: {
        activeUsers,
        activeEmployees,
        totalCustomers,
        openPipelineAmount,
        wonAmount,
        pendingTasks,
        auditEventsLast24h,
      },
      opportunitiesByStage,
      recentAuditLogs: recentAuditRows.map((row) => ({
        id: row.id,
        action: row.action,
        entityType: row.entityType,
        actorEmail: row.actor?.email ?? null,
        createdAt: row.createdAt,
      })),
    };
  }

  async getEmployeeDashboard(
    userId: string,
    employeeId: string | null,
  ): Promise<EmployeeDashboardData> {
    if (!employeeId) {
      return {
        kpis: {
          assignedCustomers: 0,
          openOpportunities: 0,
          openPipelineAmount: 0,
          wonAmount: 0,
          pendingTasks: 0,
        },
        opportunitiesByStage: buildStageBreakdown([]),
        recentActivities: [],
      };
    }

    const [assignedCustomers, pendingTasks, oppGrouped, recentActivityRows] = await Promise.all([
      this.prisma.customer.count({
        where: {
          deletedAt: null,
          assignments: { some: { employeeId, unassignedAt: null } },
        },
      }),
      this.prisma.task.count({
        where: {
          status: { in: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS] },
          OR: [{ assignedToUserId: userId }, { createdByUserId: userId }],
        },
      }),
      this.prisma.opportunity.groupBy({
        by: ['stage'],
        where: {
          customer: { deletedAt: null },
          OR: [
            { ownerEmployeeId: employeeId },
            { customer: { assignments: { some: { employeeId, unassignedAt: null } } } },
          ],
        },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.activity.findMany({
        where: {
          customer: {
            deletedAt: null,
            assignments: { some: { employeeId, unassignedAt: null } },
          },
        },
        orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
        take: 6,
        include: {
          customer: { select: { companyName: true, firstName: true, lastName: true } },
          performedBy: { select: { firstName: true, lastName: true } },
        },
      }),
    ]);

    const opportunitiesByStage = buildStageBreakdown(oppGrouped);
    const openStages = opportunitiesByStage.filter(
      (s) => s.stage !== OpportunityStage.WON && s.stage !== OpportunityStage.LOST,
    );
    const openOpportunities = openStages.reduce((acc, s) => acc + s.count, 0);
    const openPipelineAmount = openStages.reduce((acc, s) => acc + s.totalAmount, 0);
    const wonAmount =
      opportunitiesByStage.find((s) => s.stage === OpportunityStage.WON)?.totalAmount ?? 0;

    return {
      kpis: {
        assignedCustomers,
        openOpportunities,
        openPipelineAmount,
        wonAmount,
        pendingTasks,
      },
      opportunitiesByStage,
      recentActivities: recentActivityRows.map((row) => ({
        id: row.id,
        type: row.type,
        subject: row.subject,
        customerName:
          row.customer.companyName ?? `${row.customer.firstName} ${row.customer.lastName}`,
        performedByName: `${row.performedBy.firstName} ${row.performedBy.lastName}`,
        occurredAt: row.occurredAt,
        isVisibleToClient: row.isVisibleToClient,
      })),
    };
  }

  async getClientDashboard(userId: string): Promise<ClientDashboardData> {
    const [customer, unreadNotificationsCount, assignedTasksCount] = await Promise.all([
      this.prisma.customer.findFirst({
        where: { userId, deletedAt: null },
        include: {
          assignments: {
            where: { unassignedAt: null },
            orderBy: [{ isPrimary: 'desc' }, { assignedAt: 'asc' }],
            take: 1,
            include: {
              employee: {
                select: {
                  user: { select: { firstName: true, lastName: true, email: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.notification.count({
        where: { recipientUserId: userId, isRead: false },
      }),
      this.prisma.task.count({
        where: { assignedToUserId: userId, status: { not: TaskStatus.CANCELLED } },
      }),
    ]);

    if (!customer) {
      return {
        account: {
          customerStatus: null,
          companyName: null,
          assignedExecutive: null,
        },
        kpis: {
          visibleActivitiesCount: 0,
          unreadNotificationsCount,
          assignedTasksCount,
        },
        recentActivities: [],
      };
    }

    const [visibleActivitiesCount, recentActivityRows] = await Promise.all([
      this.prisma.activity.count({
        where: { customerId: customer.id, isVisibleToClient: true },
      }),
      this.prisma.activity.findMany({
        where: { customerId: customer.id, isVisibleToClient: true },
        orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
        take: 5,
        include: {
          customer: { select: { companyName: true, firstName: true, lastName: true } },
          performedBy: { select: { firstName: true, lastName: true } },
        },
      }),
    ]);

    const primaryAssignment = customer.assignments[0];

    return {
      account: {
        customerStatus: customer.status,
        companyName: customer.companyName,
        assignedExecutive: primaryAssignment
          ? {
              name: `${primaryAssignment.employee.user.firstName} ${primaryAssignment.employee.user.lastName}`,
              email: primaryAssignment.employee.user.email,
            }
          : null,
      },
      kpis: {
        visibleActivitiesCount,
        unreadNotificationsCount,
        assignedTasksCount,
      },
      recentActivities: recentActivityRows.map((row) => ({
        id: row.id,
        type: row.type,
        subject: row.subject,
        customerName:
          row.customer.companyName ?? `${row.customer.firstName} ${row.customer.lastName}`,
        performedByName: `${row.performedBy.firstName} ${row.performedBy.lastName}`,
        occurredAt: row.occurredAt,
        isVisibleToClient: row.isVisibleToClient,
      })),
    };
  }

  async getReportsOverview(employeeId: string | null): Promise<ReportsOverviewData> {
    const customerWhere: Prisma.CustomerWhereInput = {
      deletedAt: null,
      ...(employeeId ? { assignments: { some: { employeeId, unassignedAt: null } } } : {}),
    };

    const oppWhere: Prisma.OpportunityWhereInput = {
      customer: { deletedAt: null },
      ...(employeeId
        ? {
            OR: [
              { ownerEmployeeId: employeeId },
              { customer: { assignments: { some: { employeeId, unassignedAt: null } } } },
            ],
          }
        : {}),
    };

    const taskWhere: Prisma.TaskWhereInput = employeeId
      ? {
          customer: { assignments: { some: { employeeId, unassignedAt: null } } },
        }
      : {};

    const [customerGrouped, oppGrouped, taskGrouped] = await Promise.all([
      this.prisma.customer.groupBy({
        by: ['status'],
        where: customerWhere,
        _count: { _all: true },
      }),
      this.prisma.opportunity.groupBy({
        by: ['stage'],
        where: oppWhere,
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: taskWhere,
        _count: { _all: true },
      }),
    ]);

    const opportunitiesByStage = buildStageBreakdown(oppGrouped);
    const totalOpportunities = opportunitiesByStage.reduce((acc, s) => acc + s.count, 0);
    const wonStage = opportunitiesByStage.find((s) => s.stage === OpportunityStage.WON);
    const lostStage = opportunitiesByStage.find((s) => s.stage === OpportunityStage.LOST);
    const closedCount = (wonStage?.count ?? 0) + (lostStage?.count ?? 0);
    const conversionRatePercent =
      closedCount > 0 ? Math.round(((wonStage?.count ?? 0) / closedCount) * 100) : 0;

    const openPipelineAmount = opportunitiesByStage
      .filter((s) => s.stage !== OpportunityStage.WON && s.stage !== OpportunityStage.LOST)
      .reduce((acc, s) => acc + s.totalAmount, 0);

    const totalCustomers = customerGrouped.reduce((acc, item) => acc + item._count._all, 0);

    return {
      scope: employeeId ? 'employee' : 'global',
      totalCustomers,
      totalOpportunities,
      openPipelineAmount,
      wonAmount: wonStage?.totalAmount ?? 0,
      conversionRatePercent,
      opportunitiesByStage,
      customersByStatus: customerGrouped.map((row) => ({
        status: row.status,
        count: row._count._all,
      })),
      tasksByStatus: taskGrouped.map((row) => ({
        status: row.status,
        count: row._count._all,
      })),
    };
  }
}
