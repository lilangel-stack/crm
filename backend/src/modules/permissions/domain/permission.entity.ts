export interface PermissionEntity {
  id: string;
  code: string;
  resource: string;
  action: string;
  description: string | null;
  createdAt: Date;
}
