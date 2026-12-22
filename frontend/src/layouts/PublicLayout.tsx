import { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../app/providers/auth.context';
import { useAuth } from '../app/providers/useAuth';
import { CloseIcon, MenuIcon } from '../components/ui/Icons';

type LandingTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'crm_landing_theme';

function getInitialLandingTheme(): LandingTheme {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

function CrmBrandIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#00D2D2" />
      <path
        d="M9.5 20.5C9.5 16.5 12.2 12 16 12C19.8 12 22.5 16.5 22.5 20.5"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="11.5" cy="19.5" r="2.2" fill="#FFFFFF" />
      <circle cx="20.5" cy="19.5" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

function ChevronDownIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2.5V5M12 19V21.5M4.93 4.93L6.7 6.7M17.3 17.3L19.07 19.07M2.5 12H5M19 12H21.5M4.93 19.07L6.7 17.3M17.3 6.7L19.07 4.93"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path
        d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productMenuOpen, setProductMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<LandingTheme>(getInitialLandingTheme);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = (): void => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProductMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = (): void => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const dashboardPath = user ? getDefaultRouteForRoles(user.roles) : '/login';

  return (
    <div
      data-landing-theme={theme}
      className="flex min-h-screen flex-col bg-white text-[#111318] transition-colors duration-300 selection:bg-[#00D2D2]/20 selection:text-[#111318] landing-dark:bg-[#090A0F] landing-dark:text-zinc-100 landing-dark:selection:bg-[#00D2D2]/30 landing-dark:selection:text-white"
    >
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/85 shadow-[0_8px_32px_rgba(17,19,24,0.04)] backdrop-blur-xl landing-dark:bg-[#090A0F]/80 landing-dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
            : 'bg-white/95 backdrop-blur-md landing-dark:bg-[#090A0F]/95'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Primary Navigation */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <CrmBrandIcon className="h-7 w-7 shrink-0" />
              <span className="font-display text-[19px] tracking-[-0.03em] text-[#111318] landing-dark:text-white">
                <strong className="font-bold">crm</strong>{' '}
                <span className="font-normal text-zinc-700 landing-dark:text-zinc-300">Ventas</span>
              </span>
            </Link>

            <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
              {/* Interactive Producto Mega-Dropdown */}
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProductMenuOpen((prev) => !prev)}
                  aria-expanded={productMenuOpen}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors ${
                    productMenuOpen
                      ? 'bg-[#EEF6FF] text-[#0066FF] landing-dark:bg-sky-500/15 landing-dark:text-sky-300'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-[#111318] landing-dark:text-zinc-300 landing-dark:hover:bg-white/[0.06] landing-dark:hover:text-white'
                  }`}
                >
                  Producto
                  <ChevronDownIcon
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      productMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {productMenuOpen && (
                  <div className="absolute top-[52px] left-0 z-50 w-[680px] rounded-2xl border border-zinc-200/90 bg-white p-7 shadow-[0_24px_60px_rgba(17,19,24,0.12)] landing-dark:border-white/12 landing-dark:bg-[#11141F] landing-dark:shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
                    <div className="grid grid-cols-3 gap-6">
                      <div className="space-y-3 border-r border-zinc-100 pr-5 landing-dark:border-white/10">
                        <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                          CRM Principal
                        </p>
                        <ul className="space-y-2.5 text-sm">
                          <li>
                            <a
                              href="/#beneficios"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF] landing-dark:text-zinc-200 landing-dark:hover:text-[#00D2D2]"
                            >
                              Pipeline de ventas
                            </a>
                          </li>
                          <li>
                            <a
                              href="/#flujos"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF] landing-dark:text-zinc-200 landing-dark:hover:text-[#00D2D2]"
                            >
                              Automatización comercial
                            </a>
                          </li>
                          <li>
                            <a
                              href="/#contexto"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF] landing-dark:text-zinc-200 landing-dark:hover:text-[#00D2D2]"
                            >
                              Reportes y analítica
                            </a>
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-3 border-r border-zinc-100 pr-5 landing-dark:border-white/10">
                        <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                          Portales por Rol
                        </p>
                        <ul className="space-y-2.5 text-sm">
                          <li>
                            <Link
                              to="/admin"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF] landing-dark:text-zinc-200 landing-dark:hover:text-[#00D2D2]"
                            >
                              Panel Administrador
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/employee"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF] landing-dark:text-zinc-200 landing-dark:hover:text-[#00D2D2]"
                            >
                              Espacio Empleado
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/client"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF] landing-dark:text-zinc-200 landing-dark:hover:text-[#00D2D2]"
                            >
                              Portal de Cliente
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-3">
                        <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                          Seguridad
                        </p>
                        <a
                          href="/#portales"
                          onClick={() => setProductMenuOpen(false)}
                          className="group flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-zinc-50 landing-dark:hover:bg-white/[0.04]"
                        >
                          <CrmBrandIcon className="h-9 w-9 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-[#111318] group-hover:text-[#0066FF] landing-dark:text-white landing-dark:group-hover:text-[#00D2D2]">
                              RBAC y Auditoría
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 landing-dark:text-zinc-400">
                              Permisos granulares, aislamiento por cuenta y registro inmutable.
                            </p>
                          </div>
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <a
                href="/#portales"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318] landing-dark:text-zinc-300 landing-dark:hover:bg-white/[0.06] landing-dark:hover:text-white"
              >
                Portales
              </a>
              <a
                href="/#flujos"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318] landing-dark:text-zinc-300 landing-dark:hover:bg-white/[0.06] landing-dark:hover:text-white"
              >
                Soluciones
              </a>
              <a
                href="/#planes"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318] landing-dark:text-zinc-300 landing-dark:hover:bg-white/[0.06] landing-dark:hover:text-white"
              >
                Precios
              </a>
              <a
                href="/#faq"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318] landing-dark:text-zinc-300 landing-dark:hover:bg-white/[0.06] landing-dark:hover:text-white"
              >
                Preguntas
              </a>
            </nav>
          </div>

          {/* Right: Theme Switcher + Auth Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 transition-all hover:border-zinc-300 hover:bg-zinc-100 hover:text-[#111318] landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-amber-300 landing-dark:hover:border-white/30 landing-dark:hover:bg-white/10"
            >
              {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <>
                <span className="text-sm text-zinc-500 landing-dark:text-zinc-400">
                  {user?.firstName} {user?.lastName}
                </span>
                <Link
                  to={dashboardPath}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111318] px-5 text-sm font-medium text-white transition-all hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-zinc-200"
                >
                  Ir al Dashboard
                  <span aria-hidden="true">→</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:text-[#111318] landing-dark:text-zinc-300 landing-dark:hover:text-white"
                >
                  Iniciar sesión
                </Link>
                <a
                  href="/#portales"
                  className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-900 px-5 text-[14px] font-medium text-[#111318] transition-colors hover:bg-zinc-100 landing-dark:border-white/25 landing-dark:text-zinc-100 landing-dark:hover:bg-white/10"
                >
                  Ver portales
                </a>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111318] px-5 text-[14px] font-medium text-white transition-all hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-zinc-200"
                >
                  Empezar ahora
                  <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 landing-dark:border-white/15 landing-dark:bg-white/[0.06] landing-dark:text-amber-300"
            >
              {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-zinc-700 hover:bg-zinc-100 landing-dark:text-zinc-200 landing-dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden landing-dark:border-white/10 landing-dark:bg-[#0D1018]">
            <nav className="flex flex-col gap-1.5">
              <a
                href="/#beneficios"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 landing-dark:text-zinc-200 landing-dark:hover:bg-white/[0.06]"
              >
                Producto
              </a>
              <a
                href="/#portales"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 landing-dark:text-zinc-200 landing-dark:hover:bg-white/[0.06]"
              >
                Portales por rol
              </a>
              <a
                href="/#flujos"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 landing-dark:text-zinc-200 landing-dark:hover:bg-white/[0.06]"
              >
                Soluciones
              </a>
              <a
                href="/#planes"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 landing-dark:text-zinc-200 landing-dark:hover:bg-white/[0.06]"
              >
                Precios
              </a>
              <a
                href="/#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 landing-dark:text-zinc-200 landing-dark:hover:bg-white/[0.06]"
              >
                Preguntas frecuentes
              </a>
              <div className="mt-3 flex flex-col gap-2 border-t border-zinc-200 pt-3 landing-dark:border-white/10">
                {isAuthenticated ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-[#111318] px-4 py-2.5 text-center text-sm font-medium text-white landing-dark:bg-white landing-dark:text-[#090A0F]"
                  >
                    Ir al Dashboard →
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-full border border-zinc-300 px-4 py-2.5 text-center text-sm font-medium text-[#111318] landing-dark:border-white/20 landing-dark:text-white"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-full bg-[#111318] px-4 py-2.5 text-center text-sm font-medium text-white landing-dark:bg-white landing-dark:text-[#090A0F]"
                    >
                      Empezar ahora →
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
        {/* Diffused tapered bottom hairline + soft downward fade */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-zinc-300/65 to-transparent transition-opacity duration-300 landing-dark:via-white/15 ${
            scrolled ? 'opacity-100' : 'opacity-45'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-full h-5 bg-gradient-to-b from-white/80 via-white/25 to-transparent transition-opacity duration-300 landing-dark:from-[#090A0F]/80 landing-dark:via-[#090A0F]/25 ${
            scrolled ? 'opacity-100' : 'opacity-50'
          }`}
        />
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Multi-Column Footer (Light + Dark Mode) */}
      <footer className="border-t border-zinc-200 bg-white text-zinc-600 transition-colors duration-300 landing-dark:border-white/10 landing-dark:bg-[#090A0F] landing-dark:text-zinc-400">
        <div className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-6">
            <div className="col-span-2 space-y-4 lg:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <CrmBrandIcon className="h-7 w-7" />
                <span className="font-display text-[19px] tracking-[-0.03em] text-[#111318] landing-dark:text-white">
                  <strong className="font-bold">crm</strong>{' '}
                  <span className="font-normal text-zinc-700 landing-dark:text-zinc-300">
                    Ventas
                  </span>
                </span>
              </Link>
              <p className="max-w-xs text-sm leading-relaxed text-zinc-500 landing-dark:text-zinc-400">
                Plataforma comercial unificada para administrar clientes, pipeline de ventas,
                tareas, auditoría y portales por rol.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318] landing-dark:text-white">
                Casos de uso
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500 landing-dark:text-zinc-400">
                <li>
                  <a
                    href="/#beneficios"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Gestión de leads
                  </a>
                </li>
                <li>
                  <a
                    href="/#beneficios"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Cartera de clientes
                  </a>
                </li>
                <li>
                  <a
                    href="/#flujos"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Pipeline de ventas
                  </a>
                </li>
                <li>
                  <a
                    href="/#contexto"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Reportes ejecutivos
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318] landing-dark:text-white">
                Portales
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500 landing-dark:text-zinc-400">
                <li>
                  <Link
                    to="/admin"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Administrador
                  </Link>
                </li>
                <li>
                  <Link
                    to="/employee"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Empleado
                  </Link>
                </li>
                <li>
                  <Link
                    to="/client"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Portal Cliente
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318] landing-dark:text-white">
                Recursos
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500 landing-dark:text-zinc-400">
                <li>
                  <a
                    href="/#planes"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Planes y precios
                  </a>
                </li>
                <li>
                  <a
                    href="/#testimonios"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Casos de éxito
                  </a>
                </li>
                <li>
                  <a
                    href="/#faq"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Preguntas frecuentes
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318] landing-dark:text-white">Cuenta</p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500 landing-dark:text-zinc-400">
                <li>
                  <Link
                    to="/login"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Iniciar sesión
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Registrarse
                  </Link>
                </li>
                <li>
                  <Link
                    to="/forgot-password"
                    className="transition-colors hover:text-[#111318] landing-dark:hover:text-white"
                  >
                    Recuperar clave
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-8 text-xs text-zinc-500 sm:flex-row landing-dark:border-white/10 landing-dark:text-zinc-500">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 landing-dark:border-white/12 landing-dark:bg-white/[0.04] landing-dark:text-zinc-300">
                RBAC
              </span>
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 landing-dark:border-white/12 landing-dark:bg-white/[0.04] landing-dark:text-zinc-300">
                ISO 27001 Ready
              </span>
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 landing-dark:border-white/12 landing-dark:bg-white/[0.04] landing-dark:text-zinc-300">
                Auditoría Inmutable
              </span>
            </div>
            <p>© {new Date().getFullYear()} CRM Ventas. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
