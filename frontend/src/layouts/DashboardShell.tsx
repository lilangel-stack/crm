import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../app/providers/useAuth';
import { useToast } from '../components/feedback/useToast';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { BellIcon, CloseIcon, LogOutIcon, MenuIcon, UserCircleIcon } from '../components/ui/Icons';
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

function SidebarBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5 text-white">
      <rect x="3" y="3" width="6" height="6" rx="1.5" fill="currentColor" />
      <rect x="11" y="3" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.45" />
      <rect x="3" y="11" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.45" />
      <rect x="10" y="10" width="6" height="6" rx="1.5" fill="currentColor" />
      <rect x="17" y="17" width="4" height="4" rx="1" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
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
  const [navSearch, setNavSearch] = useState('');
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const userDisplayName = user ? `${user.firstName} ${user.lastName}` : 'Usuario';
  const userEmail = user?.email ?? '';
  const notificationsPath = `/${role.toLowerCase()}/notifications`;

  const filteredNavItems = useMemo(() => {
    const query = navSearch.trim().toLowerCase();
    if (!query) return navItems;
    return navItems.filter((item) => item.label.toLowerCase().includes(query));
  }, [navItems, navSearch]);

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
    <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
      <div className="mb-4 px-0.5">
        <div className="relative">
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Buscar módulo..."
            aria-label="Filtrar módulos de navegación"
            className="w-full rounded-lg border border-white/[0.08] bg-[#131316] py-2 pr-3 pl-3 text-xs text-zinc-200 placeholder:text-zinc-500 transition-colors focus:border-white/25 focus:outline-none"
          />
        </div>
      </div>

      <p className="mb-2 px-3 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
        Plataforma
      </p>

      <nav aria-label={`Navegación de ${portalTitle}`} className="flex-1 space-y-0.5">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                isActive
                  ? 'bg-white/[0.09] text-white shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset]'
                  : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100',
              )
            }
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 opacity-85 group-hover:opacity-100">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge && (
              <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#08080a] text-zinc-100">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0a0a0c] text-zinc-100 lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.05]">
              <SidebarBrandIcon />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-white">
                CRM Ventas
              </span>
              <span className="block text-[11px] text-zinc-500">{portalTitle}</span>
            </div>
          </Link>
        </div>

        {renderNavLinks()}

        <div className="p-3">
          <div className="rounded-xl border border-white/[0.07] bg-[#111113] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-zinc-100">{userDisplayName}</p>
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
            </div>
            <p className="mt-0.5 truncate text-[11px] text-zinc-500">{userEmail}</p>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-white/[0.08] bg-[#0a0a0c] text-zinc-100 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
              <span className="text-sm font-semibold text-white">{portalTitle}</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Cerrar barra lateral"
                className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0a0a0c]/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú de navegación"
              className="cursor-pointer rounded-lg p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold tracking-tight text-white">{portalTitle}</span>
              <Badge variant={roleBadgeVariant}>{roleLabel}</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={notificationsPath}
              aria-label="Ver notificaciones"
              className="relative rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <BellIcon className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-zinc-950">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <div className="hidden items-center gap-2.5 border-l border-white/[0.08] pl-3 sm:flex">
              <UserCircleIcon className="h-7 w-7 text-zinc-500" />
              <div className="leading-tight">
                <p className="text-xs font-medium text-zinc-100">{userDisplayName}</p>
                <p className="text-[11px] text-zinc-500">{userEmail}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              aria-label="Cerrar sesión"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.10] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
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
