import type { CreateRoleInput, RoleEntity, UpdateRoleInput } from './role.entity';

export const ROLE_REPOSITORY = Symbol('ROLE_REPOSITORY');

export interface RoleRepository {
  findAll(): Promise<RoleEntity[]>;
  findById(id: string): Promise<RoleEntity | null>;
  findByCode(code: string): Promise<RoleEntity | null>;
  create(input: CreateRoleInput): Promise<RoleEntity>;
  update(id: string, input: UpdateRoleInput): Promise<RoleEntity>;
  delete(id: string): Promise<void>;
  replacePermissions(roleId: string, permissionIds: string[]): Promise<RoleEntity>;
}
