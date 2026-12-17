import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { CustomersService } from '../application/customers.service';
import type { ClientPortalProfile } from '../domain/customer.entity';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';

@ApiTags('Client Portal')
@ApiBearerAuth()
@Controller('client')
export class ClientPortalController {
  constructor(private readonly customersService: CustomersService) {}

  @Get('profile')
  @RequirePermissions(PERMISSIONS.PROFILE_READ_OWN)
  @ApiOperation({ summary: 'Get authenticated client own portal profile' })
  getOwnProfile(@CurrentUser() actor: AuthenticatedUser): Promise<ClientPortalProfile> {
    return this.customersService.getClientPortalProfile(actor);
  }

  @Patch('profile')
  @RequirePermissions(PERMISSIONS.PROFILE_UPDATE_OWN)
  @ApiOperation({ summary: 'Update permitted own profile fields for authenticated client' })
  updateOwnProfile(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: UpdateClientProfileDto,
  ): Promise<ClientPortalProfile> {
    return this.customersService.updateClientPortalProfile(actor, dto);
  }
}
