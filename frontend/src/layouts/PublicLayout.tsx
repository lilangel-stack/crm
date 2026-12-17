import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../app/providers/auth.context';
import { useAuth } from '../app/providers/useAuth';
import { Badge } from '../components/ui/Badge';
import { CloseIcon, MenuIcon, ShieldIcon } from '../components/ui/Icons';
import { useHealthStatus } from '../hooks/useHealthStatus';

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: health, loading } = useHealthStatus();
  const { user, isAuthenticated } = useAuth();

  const dashboardPath = user ? getDefaultRouteForRoles(user.roles) : '/login';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <ShieldIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                CRM Ventas
              </span>
              <span className="block text-[11px] font-medium text-slate-500">Monolito Modular</span>
            </div>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-7 md:flex">
            <a
              href="/#caracteristicas"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Características
            </a>
            <a
              href="/#roles"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Portales por rol
            </a>
            <a
              href="/#seguridad"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Seguridad
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {!loading && health?.status === 'ok' && (
              <Badge variant="success" dot>
                API activa
              </Badge>
            )}
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700"
              >
                Ir a mi panel
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700"
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-2">
              <a
                href="/#caracteristicas"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Características
              </a>
              <a
                href="/#roles"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Portales por rol
              </a>
              <a
                href="/#seguridad"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Seguridad
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Ir a mi panel
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
                    >
                      Crear cuenta
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CRM Ventas · Arquitectura Monolito Modular.</p>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-slate-900">
              Acceso
            </Link>
            <Link to="/register" className="hover:text-slate-900">
              Registro
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
