import type { ActivityType, OpportunityStage } from './crm.types';
import type { CustomerStatus } from './customer.types';

export interface NotificationItem {
  id: string;
  recipientUserId: string;
  type: string;
  title: string;
  message: string;
  entityType: string | null;
  entityId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  actorUserId: string | null;
  actor: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface StageBreakdownItem {
  stage: OpportunityStage;
  count: number;
  totalAmount: number;
}

export interface StatusBreakdownItem {
  status: string;
  count: number;
}

export interface RecentActivityItem {
  id: string;
  type: ActivityType;
  subject: string;
  customerName: string;
  performedByName: string;
  occurredAt: string;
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
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    actorEmail: string | null;
    createdAt: string;
  }>;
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
  recentActivities: RecentActivityItem[];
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
  recentActivities: RecentActivityItem[];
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
