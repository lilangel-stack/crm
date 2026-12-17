import type { PermissionEntity } from './permission.entity';

export const PERMISSION_REPOSITORY = Symbol('PERMISSION_REPOSITORY');

export interface PermissionRepository {
  findAll(): Promise<PermissionEntity[]>;
  findByCodes(codes: string[]): Promise<PermissionEntity[]>;
}
