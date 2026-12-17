import {
  ActivityIcon,
  BellIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UserCircleIcon,
} from '../components/ui/Icons';
import type { SidebarNavItem } from '../types/navigation.types';
import { DashboardShell } from './DashboardShell';

const clientNavItems: SidebarNavItem[] = [
  {
    label: 'Mi resumen',
    to: '/client',
    icon: <LayoutDashboardIcon className="h-4 w-4" />,
    end: true,
  },
  {
    label: 'Mi perfil',
    to: '/client/profile',
    icon: <UserCircleIcon className="h-4 w-4" />,
  },
  {
    label: 'Historial de actividades',
    to: '/client/activities',
    icon: <ActivityIcon className="h-4 w-4" />,
  },
  {
    label: 'Notificaciones',
    to: '/client/notifications',
    icon: <BellIcon className="h-4 w-4" />,
  },
  {
    label: 'Configuración de cuenta',
    to: '/client/settings',
    icon: <SettingsIcon className="h-4 w-4" />,
  },
];

export function ClientLayout() {
  return (
    <DashboardShell
      role="CLIENT"
      roleLabel="Cliente"
      roleBadgeVariant="neutral"
      portalTitle="Portal de Clientes"
      navItems={clientNavItems}
      userDisplayName="Perfil Cliente"
      userEmail="cliente@crm.local (Fase 3)"
    />
  );
}
