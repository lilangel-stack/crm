import type { ActivityType } from '@prisma/client';

export interface ActivityEntity {
  id: string;
  type: ActivityType;
  subject: string;
  description: string | null;
  occurredAt: Date;
  customerId: string;
  customerName: string;
  opportunityId: string | null;
  opportunityTitle: string | null;
  performedByUserId: string;
  performedByName: string;
  isVisibleToClient: boolean;
  createdAt: Date;
}

export interface ListActivitiesFilter {
  page: number;
  limit: number;
  search?: string;
  type?: ActivityType;
  customerId?: string;
  opportunityId?: string;
  scopedEmployeeId?: string;
  clientPortalCustomerId?: string;
  onlyClientVisible?: boolean;
}

export interface CreateActivityPersistence {
  type: ActivityType;
  subject: string;
  description?: string | null;
  occurredAt: Date;
  customerId: string;
  opportunityId?: string | null;
  performedByUserId: string;
  isVisibleToClient: boolean;
}
