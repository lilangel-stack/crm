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
import { CustomersService } from '../application/customers.service';
import type { CustomerEntity } from '../domain/customer.entity';
import { AssignCustomerDto } from './dto/assign-customer.dto';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { ListCustomersQueryDto } from './dto/list-customers-query.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@ApiTags('Customers')
@ApiBearerAuth()
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({
    summary: 'List paginated customers (ADMIN: all, EMPLOYEE: assigned only, CLIENT: 403)',
  })
  listCustomers(
    @Query() query: ListCustomersQueryDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<CustomerEntity[], PaginationMeta>> {
    return this.customersService.list(actor, {
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
      type: query.type,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.CUSTOMERS_CREATE)
  @ApiOperation({ summary: 'Create a customer record (auto-assigned if created by EMPLOYEE)' })
  createCustomer(
    @Body() dto: CreateCustomerDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<CustomerEntity> {
    return this.customersService.create(dto, actor, this.extractMeta(req));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer details with strict ownership and scope enforcement' })
  getCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<CustomerEntity> {
    return this.customersService.getById(id, actor, this.extractMeta(req));
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.CUSTOMERS_UPDATE)
  @ApiOperation({ summary: 'Update customer details (ADMIN: any, EMPLOYEE: assigned only)' })
  updateCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCustomerDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<CustomerEntity> {
    return this.customersService.update(id, dto, actor, this.extractMeta(req));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(PERMISSIONS.CUSTOMERS_DELETE)
  @ApiOperation({ summary: 'Soft-delete a customer record (ADMIN)' })
  async deleteCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<void> {
    await this.customersService.softDelete(id, actor, this.extractMeta(req));
  }

  @Post(':id/assignments')
  @RequirePermissions(PERMISSIONS.CUSTOMERS_ASSIGN)
  @ApiOperation({ summary: 'Assign an employee to manage a customer (ADMIN)' })
  assignEmployee(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignCustomerDto,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<CustomerEntity> {
    return this.customersService.assignEmployee(id, dto, actor, this.extractMeta(req));
  }

  @Delete(':id/assignments/:assignmentId')
  @RequirePermissions(PERMISSIONS.CUSTOMERS_ASSIGN)
  @ApiOperation({ summary: 'End an active employee assignment for a customer (ADMIN)' })
  unassignEmployee(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() req: RequestWithContext,
  ): Promise<CustomerEntity> {
    return this.customersService.unassignEmployee(id, assignmentId, actor, this.extractMeta(req));
  }

  private extractMeta(req: RequestWithContext): {
    ipAddress: string | null;
    userAgent: string | null;
  } {
    return {
      ipAddress: req.ip ?? null,
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    };
  }
}
