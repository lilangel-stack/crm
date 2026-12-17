export const SYSTEM_ROLES = {
  ADMIN: 'ADMIN',
  EMPLOYEE: 'EMPLOYEE',
  CLIENT: 'CLIENT',
} as const;

export type SystemRoleCode = (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES];

export const PERMISSIONS = {
  USERS_READ: 'users:read',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',

  EMPLOYEES_READ: 'employees:read',
  EMPLOYEES_MANAGE: 'employees:manage',

  ROLES_READ: 'roles:read',
  ROLES_MANAGE: 'roles:manage',

  CUSTOMERS_READ_ALL: 'customers:read:all',
  CUSTOMERS_READ_ASSIGNED: 'customers:read:assigned',
  CUSTOMERS_CREATE: 'customers:create',
  CUSTOMERS_UPDATE: 'customers:update',
  CUSTOMERS_DELETE: 'customers:delete',
  CUSTOMERS_ASSIGN: 'customers:assign',

  PROFILE_READ_OWN: 'profile:read:own',
  PROFILE_UPDATE_OWN: 'profile:update:own',

  SALES_READ: 'sales:read',
  SALES_MANAGE: 'sales:manage',

  TASKS_READ: 'tasks:read',
  TASKS_MANAGE: 'tasks:manage',

  ACTIVITIES_READ: 'activities:read',
  ACTIVITIES_CREATE: 'activities:create',

  REPORTS_READ: 'reports:read',

  DASHBOARDS_ADMIN: 'dashboards:admin',
  DASHBOARDS_EMPLOYEE: 'dashboards:employee',
  DASHBOARDS_CLIENT: 'dashboards:client',

  AUDIT_READ: 'audit:read',
  SETTINGS_MANAGE: 'settings:manage',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export interface PermissionDefinition {
  code: PermissionCode;
  resource: string;
  action: string;
  description: string;
}

export const PERMISSION_CATALOG: PermissionDefinition[] = [
  {
    code: PERMISSIONS.USERS_READ,
    resource: 'users',
    action: 'read',
    description: 'Consultar usuarios',
  },
  {
    code: PERMISSIONS.USERS_CREATE,
    resource: 'users',
    action: 'create',
    description: 'Crear usuarios',
  },
  {
    code: PERMISSIONS.USERS_UPDATE,
    resource: 'users',
    action: 'update',
    description: 'Actualizar usuarios',
  },
  {
    code: PERMISSIONS.USERS_DELETE,
    resource: 'users',
    action: 'delete',
    description: 'Desactivar o eliminar usuarios',
  },

  {
    code: PERMISSIONS.EMPLOYEES_READ,
    resource: 'employees',
    action: 'read',
    description: 'Consultar empleados',
  },
  {
    code: PERMISSIONS.EMPLOYEES_MANAGE,
    resource: 'employees',
    action: 'manage',
    description: 'Crear y gestionar empleados',
  },

  {
    code: PERMISSIONS.ROLES_READ,
    resource: 'roles',
    action: 'read',
    description: 'Consultar roles y permisos',
  },
  {
    code: PERMISSIONS.ROLES_MANAGE,
    resource: 'roles',
    action: 'manage',
    description: 'Crear, editar roles y asignar permisos',
  },

  {
    code: PERMISSIONS.CUSTOMERS_READ_ALL,
    resource: 'customers',
    action: 'read:all',
    description: 'Consultar todos los clientes',
  },
  {
    code: PERMISSIONS.CUSTOMERS_READ_ASSIGNED,
    resource: 'customers',
    action: 'read:assigned',
    description: 'Consultar clientes asignados',
  },
  {
    code: PERMISSIONS.CUSTOMERS_CREATE,
    resource: 'customers',
    action: 'create',
    description: 'Crear clientes',
  },
  {
    code: PERMISSIONS.CUSTOMERS_UPDATE,
    resource: 'customers',
    action: 'update',
    description: 'Actualizar clientes',
  },
  {
    code: PERMISSIONS.CUSTOMERS_DELETE,
    resource: 'customers',
    action: 'delete',
    description: 'Eliminar clientes',
  },
  {
    code: PERMISSIONS.CUSTOMERS_ASSIGN,
    resource: 'customers',
    action: 'assign',
    description: 'Asignar clientes a empleados',
  },

  {
    code: PERMISSIONS.PROFILE_READ_OWN,
    resource: 'profile',
    action: 'read:own',
    description: 'Consultar perfil propio',
  },
  {
    code: PERMISSIONS.PROFILE_UPDATE_OWN,
    resource: 'profile',
    action: 'update:own',
    description: 'Actualizar perfil propio',
  },

  {
    code: PERMISSIONS.SALES_READ,
    resource: 'sales',
    action: 'read',
    description: 'Consultar oportunidades de venta',
  },
  {
    code: PERMISSIONS.SALES_MANAGE,
    resource: 'sales',
    action: 'manage',
    description: 'Crear y actualizar oportunidades de venta',
  },

  {
    code: PERMISSIONS.TASKS_READ,
    resource: 'tasks',
    action: 'read',
    description: 'Consultar tareas',
  },
  {
    code: PERMISSIONS.TASKS_MANAGE,
    resource: 'tasks',
    action: 'manage',
    description: 'Crear y gestionar tareas',
  },

  {
    code: PERMISSIONS.ACTIVITIES_READ,
    resource: 'activities',
    action: 'read',
    description: 'Consultar actividades',
  },
  {
    code: PERMISSIONS.ACTIVITIES_CREATE,
    resource: 'activities',
    action: 'create',
    description: 'Registrar actividades',
  },

  {
    code: PERMISSIONS.REPORTS_READ,
    resource: 'reports',
    action: 'read',
    description: 'Consultar reportes y estadísticas',
  },

  {
    code: PERMISSIONS.DASHBOARDS_ADMIN,
    resource: 'dashboards',
    action: 'admin',
    description: 'Acceder al dashboard administrativo',
  },
  {
    code: PERMISSIONS.DASHBOARDS_EMPLOYEE,
    resource: 'dashboards',
    action: 'employee',
    description: 'Acceder al dashboard de empleados',
  },
  {
    code: PERMISSIONS.DASHBOARDS_CLIENT,
    resource: 'dashboards',
    action: 'client',
    description: 'Acceder al portal de clientes',
  },

  {
    code: PERMISSIONS.AUDIT_READ,
    resource: 'audit',
    action: 'read',
    description: 'Consultar registros de auditoría',
  },
  {
    code: PERMISSIONS.SETTINGS_MANAGE,
    resource: 'settings',
    action: 'manage',
    description: 'Administrar configuración general',
  },
];

export const DEFAULT_ROLE_PERMISSIONS: Record<SystemRoleCode, PermissionCode[]> = {
  ADMIN: PERMISSION_CATALOG.map((item) => item.code),
  EMPLOYEE: [
    PERMISSIONS.PROFILE_READ_OWN,
    PERMISSIONS.PROFILE_UPDATE_OWN,
    PERMISSIONS.CUSTOMERS_READ_ASSIGNED,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_UPDATE,
    PERMISSIONS.SALES_READ,
    PERMISSIONS.SALES_MANAGE,
    PERMISSIONS.TASKS_READ,
    PERMISSIONS.TASKS_MANAGE,
    PERMISSIONS.ACTIVITIES_READ,
    PERMISSIONS.ACTIVITIES_CREATE,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.DASHBOARDS_EMPLOYEE,
  ],
  CLIENT: [
    PERMISSIONS.PROFILE_READ_OWN,
    PERMISSIONS.PROFILE_UPDATE_OWN,
    PERMISSIONS.TASKS_READ,
    PERMISSIONS.ACTIVITIES_READ,
    PERMISSIONS.DASHBOARDS_CLIENT,
  ],
};
