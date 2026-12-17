import {
  Body,
  Controller,
  Get,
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
import { SalesService } from '../application/sales.service';
import type { OpportunityEntity } from '../domain/opportunity.entity';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { ListOpportunitiesQueryDto } from './dto/list-opportunities-query.dto';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto';

@ApiTags('Sales')
@ApiBearerAuth()
@Controller('opportunities')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.SALES_READ)
  @ApiOperation({ summary: 'List paginated sales opportunities scoped by role' })
  listOpportunities(
    @Query() query: ListOpportunitiesQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<OpportunityEntity[], PaginationMeta>> {
    return this.salesService.list(actor, {
      page: query.page,
      limit: query.limit,
      search: query.search,
      stage: query.stage,
      customerId: query.customerId,
    });
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.SALES_READ)
  @ApiOperation({ summary: 'Get opportunity details with ownership scope validation' })
  getOpportunity(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<OpportunityEntity> {
    return this.salesService.getById(id, actor);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.SALES_MANAGE)
  @ApiOperation({ summary: 'Create a new sales opportunity' })
  createOpportunity(
    @Body() dto: CreateOpportunityDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<OpportunityEntity> {
    return this.salesService.create(dto, actor, {
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    });
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.SALES_MANAGE)
  @ApiOperation({ summary: 'Update sales opportunity stage, amount or details' })
  updateOpportunity(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOpportunityDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<OpportunityEntity> {
    return this.salesService.update(id, dto, actor, {
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    });
  }
}
