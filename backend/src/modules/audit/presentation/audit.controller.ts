import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import { AuditService } from '../application/audit.service';
import type { AuditLogEntity } from '../domain/audit-log.entity';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto';

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.AUDIT_READ)
  @ApiOperation({ summary: 'List paginated immutable audit log entries' })
  listAuditLogs(
    @Query() query: ListAuditLogsQueryDto,
  ): Promise<ApiSuccessResponse<AuditLogEntity[], PaginationMeta>> {
    return this.auditService.list({
      page: query.page,
      limit: query.limit,
      action: query.action,
      entityType: query.entityType,
      actorUserId: query.actorUserId,
    });
  }
}
