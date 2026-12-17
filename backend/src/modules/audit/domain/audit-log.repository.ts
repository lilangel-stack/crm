import type { AuditLogEntity, CreateAuditLogInput, ListAuditLogsFilter } from './audit-log.entity';

export const AUDIT_LOG_REPOSITORY = Symbol('AUDIT_LOG_REPOSITORY');

export interface AuditLogRepository {
  create(input: CreateAuditLogInput): Promise<AuditLogEntity>;
  findPaginated(filter: ListAuditLogsFilter): Promise<{ items: AuditLogEntity[]; total: number }>;
}
