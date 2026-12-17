import { Inject, Injectable } from '@nestjs/common';
import type { PermissionEntity } from '../domain/permission.entity';
import { PERMISSION_REPOSITORY, type PermissionRepository } from '../domain/permission.repository';

@Injectable()
export class PermissionsService {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: PermissionRepository,
  ) {}

  listAll(): Promise<PermissionEntity[]> {
    return this.permissionRepository.findAll();
  }

  findByCodes(codes: string[]): Promise<PermissionEntity[]> {
    return this.permissionRepository.findByCodes(codes);
  }
}
