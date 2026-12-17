import type { ActivityType, CustomerStatus, OpportunityStage } from '@prisma/client';

export interface StageBreakdownItem {
  stage: OpportunityStage;
  count: number;
  totalAmount: number;
}

export interface StatusBreakdownItem {
  status: string;
  count: number;
}

export interface RecentAuditItem {
  id: string;
  action: string;
  entityType: string;
  actorEmail: string | null;
  createdAt: Date;
}

export interface RecentActivitySummary {
  id: string;
  type: ActivityType;
  subject: string;
  customerName: string;
  performedByName: string;
  occurredAt: Date;
  isVisibleToClient: boolean;
}

export interface AdminDashboardData {
  kpis: {
    activeUsers: number;
    activeEmployees: number;
    totalCustomers: number;
    openPipelineAmount: number;
    wonAmount: number;
    pendingTasks: number;
    auditEventsLast24h: number;
  };
  opportunitiesByStage: StageBreakdownItem[];
  recentAuditLogs: RecentAuditItem[];
}

export interface EmployeeDashboardData {
  kpis: {
    assignedCustomers: number;
    openOpportunities: number;
    openPipelineAmount: number;
    wonAmount: number;
    pendingTasks: number;
  };
  opportunitiesByStage: StageBreakdownItem[];
  recentActivities: RecentActivitySummary[];
}

export interface ClientDashboardData {
  account: {
    customerStatus: CustomerStatus | null;
    companyName: string | null;
    assignedExecutive: { name: string; email: string } | null;
  };
  kpis: {
    visibleActivitiesCount: number;
    unreadNotificationsCount: number;
    assignedTasksCount: number;
  };
  recentActivities: RecentActivitySummary[];
}

export interface ReportsOverviewData {
  scope: 'global' | 'employee';
  totalCustomers: number;
  totalOpportunities: number;
  openPipelineAmount: number;
  wonAmount: number;
  conversionRatePercent: number;
  opportunitiesByStage: StageBreakdownItem[];
  customersByStatus: StatusBreakdownItem[];
  tasksByStatus: StatusBreakdownItem[];
}
