export interface AuditActorSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuditLogEntity {
  id: string;
  actorUserId: string | null;
  actor: AuditActorSummary | null;
  action: string;
  entityType: string;
  entityId: string | null;
  previousData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface CreateAuditLogInput {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  previousData?: Record<string, unknown> | null;
  newData?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface ListAuditLogsFilter {
  page: number;
  limit: number;
  action?: string;
  entityType?: string;
  actorUserId?: string;
}
