import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { EmployeesService } from './application/employees.service';
import { EMPLOYEE_REPOSITORY } from './domain/employee.repository';
import { PrismaEmployeeRepository } from './infrastructure/prisma-employee.repository';
import { EmployeesController } from './presentation/employees.controller';

@Module({
  imports: [AuditModule],
  controllers: [EmployeesController],
  providers: [
    EmployeesService,
    {
      provide: EMPLOYEE_REPOSITORY,
      useClass: PrismaEmployeeRepository,
    },
  ],
  exports: [EmployeesService],
})
export class EmployeesModule {}
