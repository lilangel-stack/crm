import { Module } from '@nestjs/common';
import { PermissionsService } from './application/permissions.service';
import { PERMISSION_REPOSITORY } from './domain/permission.repository';
import { PrismaPermissionRepository } from './infrastructure/prisma-permission.repository';
import { PermissionsController } from './presentation/permissions.controller';

@Module({
  controllers: [PermissionsController],
  providers: [
    PermissionsService,
    {
      provide: PERMISSION_REPOSITORY,
      useClass: PrismaPermissionRepository,
    },
  ],
  exports: [PermissionsService],
})
export class PermissionsModule {}
