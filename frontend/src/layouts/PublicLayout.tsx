import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../app/providers/auth.context';
import { useAuth } from '../app/providers/useAuth';
import { Badge } from '../components/ui/Badge';
import { CloseIcon, MenuIcon } from '../components/ui/Icons';
import { useHealthStatus } from '../hooks/useHealthStatus';

function PublicBrandMark() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="h-5 w-5 text-white">
      <circle cx="18" cy="18" r="13" stroke="currentColor" strokeWidth="2.8" />
      <path
        d="M9 24C14 18 20 13.5 27.5 12"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: health, loading } = useHealthStatus();
  const { user, isAuthenticated } = useAuth();

  const dashboardPath = user ? getDefaultRouteForRoles(user.roles) : '/login';

  return (
    <div className="flex min-h-screen flex-col bg-[#08080a] text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#08080a]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04]">
              <PublicBrandMark />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-white">
                CRM Ventas
              </span>
              <span className="block text-[11px] font-medium text-zinc-500">Monolito Modular</span>
            </div>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-7 md:flex">
            <a
              href="/#acceso"
              className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
            >
              Acceso
            </a>
            <a
              href="/#caracteristicas"
              className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
            >
              Características
            </a>
            <a
              href="/#roles"
              className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
            >
              Portales por rol
            </a>
            <a
              href="/#seguridad"
              className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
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
                className="rounded-full bg-white px-5 py-2 font-mono text-xs font-medium tracking-wider text-zinc-950 uppercase transition-colors hover:bg-zinc-200"
              >
                Ir al Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full bg-white px-5 py-2 font-mono text-xs font-medium tracking-wider text-zinc-950 uppercase transition-colors hover:bg-zinc-200"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="rounded-full border border-white/15 bg-white/[0.03] px-5 py-2 font-mono text-xs font-medium tracking-wider text-zinc-200 uppercase transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/[0.07] bg-[#0c0c0e] px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-2">
              <a
                href="/#acceso"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                Acceso
              </a>
              <a
                href="/#caracteristicas"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                Características
              </a>
              <a
                href="/#roles"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                Portales por rol
              </a>
              <a
                href="/#seguridad"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                Seguridad
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-white/[0.07] pt-3">
                {isAuthenticated ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-white px-4 py-2 text-center text-sm font-medium text-zinc-950 hover:bg-zinc-200"
                  >
                    Ir al Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg border border-white/[0.12] px-4 py-2 text-center text-sm font-medium text-zinc-200 hover:bg-white/[0.06]"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-white px-4 py-2 text-center text-sm font-medium text-zinc-950 hover:bg-zinc-200"
                    >
                      Registrarse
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

      <footer className="border-t border-white/[0.08] bg-[#08080a]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04]">
                  <PublicBrandMark />
                </span>
                <span className="text-sm font-semibold tracking-tight text-white">CRM Ventas</span>
              </Link>
              <p className="max-w-xs font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-white">
                Una experiencia comercial más inteligente.
              </p>
              <div>
                <Link
                  to={isAuthenticated ? dashboardPath : '/login'}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 font-mono text-[11px] font-medium tracking-[0.14em] text-zinc-950 uppercase transition-colors hover:bg-zinc-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                  {isAuthenticated ? 'Ir al Dashboard' : 'Comenzar'}
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                  // Plataforma
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                  <li>
                    <a href="/#acceso" className="transition-colors hover:text-white">
                      Acceso y Onboarding
                    </a>
                  </li>
                  <li>
                    <a href="/#caracteristicas" className="transition-colors hover:text-white">
                      Capacidades
                    </a>
                  </li>
                  <li>
                    <a href="/#roles" className="transition-colors hover:text-white">
                      Portales por rol
                    </a>
                  </li>
                  <li>
                    <a href="/#seguridad" className="transition-colors hover:text-white">
                      Seguridad RBAC
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                  // Portales
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                  <li>
                    <Link to="/admin" className="transition-colors hover:text-white">
                      Administrador
                    </Link>
                  </li>
                  <li>
                    <Link to="/employee" className="transition-colors hover:text-white">
                      Empleado
                    </Link>
                  </li>
                  <li>
                    <Link to="/client" className="transition-colors hover:text-white">
                      Portal Cliente
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                  // Cuenta
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      Iniciar sesión
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Registrarse
                    </Link>
                  </li>
                  <li>
                    <Link to="/forgot-password" className="transition-colors hover:text-white">
                      Recuperar clave
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-8 sm:grid-cols-5">
            {['NESTJS API', 'REACT 19', 'POSTGRESQL', 'PRISMA ORM', 'RBAC + AUDIT'].map((item) => (
              <span
                key={item}
                className="flex items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase"
              >
                <span className="h-1 w-1 rounded-full bg-zinc-500" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>

          <p className="mt-8 text-center font-mono text-[11px] text-zinc-600">
            © {new Date().getFullYear()} CRM Ventas · Arquitectura Monolito Modular.
          </p>
        </div>
      </footer>
    </div>
  );
}
