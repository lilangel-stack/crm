import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { ActivitiesService } from '../application/activities.service';
import type { ActivityEntity } from '../domain/activity.entity';
import { CreateActivityDto } from './dto/create-activity.dto';
import { ListActivitiesQueryDto } from './dto/list-activities-query.dto';

@ApiTags('Activities')
@ApiBearerAuth()
@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.ACTIVITIES_READ)
  @ApiOperation({
    summary:
      'List paginated activities (ADMIN: all, EMPLOYEE: assigned customers, CLIENT: own client-visible only)',
  })
  listActivities(
    @Query() query: ListActivitiesQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<ActivityEntity[], PaginationMeta>> {
    return this.activitiesService.list(actor, {
      page: query.page,
      limit: query.limit,
      search: query.search,
      type: query.type,
      customerId: query.customerId,
      opportunityId: query.opportunityId,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.ACTIVITIES_CREATE)
  @ApiOperation({ summary: 'Register a customer interaction activity' })
  createActivity(
    @Body() dto: CreateActivityDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ActivityEntity> {
    return this.activitiesService.create(dto, actor);
  }
}
