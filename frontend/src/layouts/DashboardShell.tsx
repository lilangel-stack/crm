import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../app/providers/useAuth';
import { useToast } from '../components/feedback/useToast';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import {
  BellIcon,
  CloseIcon,
  LogOutIcon,
  MenuIcon,
  ShieldIcon,
  UserCircleIcon,
} from '../components/ui/Icons';
import { notificationsService } from '../services/notifications.service';
import type { SidebarNavItem, UserRoleCode } from '../types/navigation.types';
import { cn } from '../utils/cn';

export interface DashboardShellProps {
  role: UserRoleCode;
  roleLabel: string;
  roleBadgeVariant: BadgeVariant;
  portalTitle: string;
  navItems: SidebarNavItem[];
}

export function DashboardShell({
  role,
  roleLabel,
  roleBadgeVariant,
  portalTitle,
  navItems,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const userDisplayName = user ? `${user.firstName} ${user.lastName}` : 'Usuario';
  const userEmail = user?.email ?? '';
  const notificationsPath = `/${role.toLowerCase()}/notifications`;

  useEffect(() => {
    let active = true;
    void notificationsService
      .getUnreadCount()
      .then((count) => {
        if (active) setUnreadCount(count);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleLogout = async (): Promise<void> => {
    setLoggingOut(true);
    try {
      await logout();
      notify({
        title: 'Sesión cerrada',
        description: 'Tu sesión se cerró de forma segura.',
        variant: 'info',
      });
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label={`Navegación de ${portalTitle}`} className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
            )
          }
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 opacity-90">{item.icon}</span>
            <span className="truncate">{item.label}</span>
          </span>
          {item.badge && (
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300 group-hover:bg-slate-700">
              {item.badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-slate-100 lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <ShieldIcon className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold text-white">CRM Ventas</span>
              <span className="block text-[11px] text-slate-400">{portalTitle}</span>
            </div>
          </Link>
        </div>

        {renderNavLinks()}

        <div className="border-t border-slate-800/80 p-4">
          <p className="truncate text-xs font-medium text-slate-200">{userDisplayName}</p>
          <p className="truncate text-[11px] text-slate-400">{userEmail}</p>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-slate-950 text-slate-100 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <span className="text-sm font-bold text-white">{portalTitle}</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Cerrar barra lateral"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú de navegación"
              className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold text-slate-900">{portalTitle}</span>
              <Badge variant={roleBadgeVariant}>{roleLabel}</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={notificationsPath}
              aria-label="Ver notificaciones"
              className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <BellIcon className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
              <UserCircleIcon className="h-7 w-7 text-slate-400" />
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900">{userDisplayName}</p>
                <p className="text-[11px] text-slate-500">{userEmail}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              aria-label="Cerrar sesión"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
            >
              <LogOutIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{loggingOut ? 'Saliendo...' : 'Salir'}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
