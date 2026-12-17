import {
  ActivityIcon,
  BarChartIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckSquareIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  ShieldIcon,
  TrendingUpIcon,
  UsersIcon,
} from '../components/ui/Icons';
import type { SidebarNavItem } from '../types/navigation.types';
import { DashboardShell } from './DashboardShell';

const adminNavItems: SidebarNavItem[] = [
  { label: 'Resumen', to: '/admin', icon: <LayoutDashboardIcon className="h-4 w-4" />, end: true },
  { label: 'Usuarios', to: '/admin/users', icon: <UsersIcon className="h-4 w-4" /> },
  { label: 'Empleados', to: '/admin/employees', icon: <BriefcaseIcon className="h-4 w-4" /> },
  { label: 'Clientes', to: '/admin/customers', icon: <BuildingIcon className="h-4 w-4" /> },
  { label: 'Roles y permisos', to: '/admin/roles', icon: <ShieldIcon className="h-4 w-4" /> },
  { label: 'Ventas', to: '/admin/sales', icon: <TrendingUpIcon className="h-4 w-4" /> },
  { label: 'Tareas', to: '/admin/tasks', icon: <CheckSquareIcon className="h-4 w-4" /> },
  { label: 'Actividades', to: '/admin/activities', icon: <ActivityIcon className="h-4 w-4" /> },
  { label: 'Reportes', to: '/admin/reports', icon: <BarChartIcon className="h-4 w-4" /> },
  { label: 'Auditoría', to: '/admin/audit', icon: <FileTextIcon className="h-4 w-4" /> },
  { label: 'Configuración', to: '/admin/settings', icon: <SettingsIcon className="h-4 w-4" /> },
];

export function AdminLayout() {
  return (
    <DashboardShell
      role="ADMIN"
      roleLabel="Administrador"
      roleBadgeVariant="info"
      portalTitle="Panel Administrativo"
      navItems={adminNavItems}
      userDisplayName="Perfil Administrador"
      userEmail="admin@crm.local (Fase 3)"
    />
  );
}
