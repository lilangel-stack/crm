import {
  ActivityIcon,
  BarChartIcon,
  BuildingIcon,
  CheckSquareIcon,
  LayoutDashboardIcon,
  TrendingUpIcon,
} from '../components/ui/Icons';
import type { SidebarNavItem } from '../types/navigation.types';
import { DashboardShell } from './DashboardShell';

const employeeNavItems: SidebarNavItem[] = [
  {
    label: 'Resumen',
    to: '/employee',
    icon: <LayoutDashboardIcon className="h-4 w-4" />,
    end: true,
  },
  {
    label: 'Clientes asignados',
    to: '/employee/customers',
    icon: <BuildingIcon className="h-4 w-4" />,
  },
  {
    label: 'Oportunidades',
    to: '/employee/sales',
    icon: <TrendingUpIcon className="h-4 w-4" />,
  },
  {
    label: 'Mis tareas',
    to: '/employee/tasks',
    icon: <CheckSquareIcon className="h-4 w-4" />,
  },
  {
    label: 'Actividades',
    to: '/employee/activities',
    icon: <ActivityIcon className="h-4 w-4" />,
  },
  {
    label: 'Indicadores',
    to: '/employee/reports',
    icon: <BarChartIcon className="h-4 w-4" />,
  },
];

export function EmployeeLayout() {
  return (
    <DashboardShell
      role="EMPLOYEE"
      roleLabel="Empleado"
      roleBadgeVariant="success"
      portalTitle="Panel de Empleados"
      navItems={employeeNavItems}
      userDisplayName="Perfil Comercial"
      userEmail="empleado@crm.local (Fase 3)"
    />
  );
}
