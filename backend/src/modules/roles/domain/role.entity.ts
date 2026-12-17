export interface RoleEntity {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  usersCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRoleInput {
  code: string;
  name: string;
  description?: string | null;
}

export interface UpdateRoleInput {
  name?: string;
  description?: string | null;
}
