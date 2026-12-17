import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { RequestWithContext } from '../../../common/types/http-request.type';
import { UsersService } from '../application/users.service';
import type { UserEntity } from '../domain/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UpdateOwnProfileDto } from './dto/update-own-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.USERS_READ)
  @ApiOperation({ summary: 'List paginated users with search and status/role filters' })
  listUsers(
    @Query() query: ListUsersQueryDto,
  ): Promise<ApiSuccessResponse<UserEntity[], PaginationMeta>> {
    return this.usersService.list({
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
      roleCode: query.roleCode,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.USERS_CREATE)
  @ApiOperation({ summary: 'Create a new user with assigned roles (ADMIN)' })
  createUser(
    @Body() dto: CreateUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<UserEntity> {
    return this.usersService.create(dto, {
      actorUserId: actor.id,
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    });
  }

  @Patch('me')
  @RequirePermissions(PERMISSIONS.PROFILE_UPDATE_OWN)
  @ApiOperation({ summary: 'Update currently authenticated user own profile fields' })
  updateOwnProfile(
    @Body() dto: UpdateOwnProfileDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<UserEntity> {
    return this.usersService.updateOwnProfile(user.id, dto);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.USERS_READ)
  @ApiOperation({ summary: 'Get user details by ID' })
  getUser(@Param('id', ParseUUIDPipe) id: string): Promise<UserEntity> {
    return this.usersService.getById(id);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.USERS_UPDATE)
  @ApiOperation({ summary: 'Update user profile, status or assigned roles (ADMIN)' })
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<UserEntity> {
    return this.usersService.update(id, dto, {
      actorUserId: actor.id,
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.USERS_DELETE)
  @ApiOperation({ summary: 'Soft-delete user account and revoke active sessions (ADMIN)' })
  async deleteUser(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<void> {
    await this.usersService.softDelete(id, {
      actorUserId: actor.id,
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    });
  }
}
