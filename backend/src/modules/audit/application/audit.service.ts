import { Inject, Injectable } from '@nestjs/common';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type {
  AuditLogEntity,
  CreateAuditLogInput,
  ListAuditLogsFilter,
} from '../domain/audit-log.entity';
import { AUDIT_LOG_REPOSITORY, type AuditLogRepository } from '../domain/audit-log.repository';

@Injectable()
export class AuditService {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async record(input: CreateAuditLogInput): Promise<AuditLogEntity> {
    return this.auditLogRepository.create(input);
  }

  async list(
    filter: ListAuditLogsFilter,
  ): Promise<ApiSuccessResponse<AuditLogEntity[], PaginationMeta>> {
    const { items, total } = await this.auditLogRepository.findPaginated(filter);
    return createPaginatedResponse(items, total, filter.page, filter.limit);
  }
}
