import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { RolesService } from './application/roles.service';
import { ROLE_REPOSITORY } from './domain/role.repository';
import { PrismaRoleRepository } from './infrastructure/prisma-role.repository';
import { RolesController } from './presentation/roles.controller';

@Module({
  imports: [PermissionsModule, AuditModule],
  controllers: [RolesController],
  providers: [
    RolesService,
    {
      provide: ROLE_REPOSITORY,
      useClass: PrismaRoleRepository,
    },
  ],
  exports: [RolesService],
})
export class RolesModule {}
