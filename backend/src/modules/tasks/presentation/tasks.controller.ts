import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import { TasksService } from '../application/tasks.service';
import type { TaskEntity } from '../domain/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.TASKS_READ)
  @ApiOperation({ summary: 'List paginated tasks scoped by user role' })
  listTasks(
    @Query() query: ListTasksQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<TaskEntity[], PaginationMeta>> {
    return this.tasksService.list(actor, {
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
      priority: query.priority,
      customerId: query.customerId,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.TASKS_MANAGE)
  @ApiOperation({ summary: 'Create a new task' })
  createTask(
    @Body() dto: CreateTaskDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<TaskEntity> {
    return this.tasksService.create(dto, actor);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.TASKS_MANAGE)
  @ApiOperation({ summary: 'Update task status, priority, due date or details' })
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<TaskEntity> {
    return this.tasksService.update(id, dto, actor);
  }
}
