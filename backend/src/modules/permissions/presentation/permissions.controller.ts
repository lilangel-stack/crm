import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { PermissionsService } from '../application/permissions.service';
import type { PermissionEntity } from '../domain/permission.entity';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.ROLES_READ)
  @ApiOperation({ summary: 'List all available RBAC permissions' })
  listPermissions(): Promise<PermissionEntity[]> {
    return this.permissionsService.listAll();
  }
}
