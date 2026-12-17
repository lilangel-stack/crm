import { Body, Controller, Get, Param, Patch, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { RequestWithContext } from '../../../common/types/http-request.type';
import { SettingsService } from '../application/settings.service';
import type { SettingValue, SystemSettingEntity } from '../domain/system-setting.entity';
import { UpdateSystemSettingDto } from './dto/update-system-setting.dto';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'Return public platform configuration settings' })
  getPublicSettings(): Promise<Record<string, SettingValue>> {
    return this.settingsService.listPublic();
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'List all platform settings (ADMIN)' })
  listSettings(): Promise<SystemSettingEntity[]> {
    return this.settingsService.listAll();
  }

  @Patch(':key')
  @ApiBearerAuth()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Update a platform setting by key (audited)' })
  updateSetting(
    @Param('key') key: string,
    @Body() dto: UpdateSystemSettingDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<SystemSettingEntity> {
    return this.settingsService.updateByKey(key, dto, {
      actorUserId: user.id,
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    });
  }
}
