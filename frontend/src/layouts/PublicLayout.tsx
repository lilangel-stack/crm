import { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../app/providers/auth.context';
import { useAuth } from '../app/providers/useAuth';
import { CloseIcon, MenuIcon } from '../components/ui/Icons';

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

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productMenuOpen, setProductMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { user, isAuthenticated } = useAuth();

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

  const dashboardPath = user ? getDefaultRouteForRoles(user.roles) : '/login';

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111318] selection:bg-[#00D2D2]/20 selection:text-[#111318]">
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-200 ${
          scrolled
            ? 'border-zinc-200/90 bg-white/95 shadow-[0_6px_24px_rgba(17,19,24,0.05)] backdrop-blur-md'
            : 'border-zinc-100 bg-white'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Primary Navigation */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <CrmBrandIcon className="h-7 w-7 shrink-0" />
              <span className="text-[19px] tracking-[-0.03em] text-[#111318]">
                <strong className="font-bold">crm</strong>{' '}
                <span className="font-normal text-zinc-700">Ventas</span>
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
                      ? 'bg-[#EEF6FF] text-[#0066FF]'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-[#111318]'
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
                  <div className="absolute top-[52px] left-0 z-50 w-[680px] rounded-2xl border border-zinc-200/90 bg-white p-7 shadow-[0_24px_60px_rgba(17,19,24,0.12)]">
                    <div className="grid grid-cols-3 gap-6">
                      <div className="space-y-3 border-r border-zinc-100 pr-5">
                        <p className="text-[11px] font-semibold tracking-[0.08em] text-zinc-400 uppercase">
                          CRM Principal
                        </p>
                        <ul className="space-y-2.5 text-sm">
                          <li>
                            <a
                              href="/#beneficios"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF]"
                            >
                              Pipeline de ventas
                            </a>
                          </li>
                          <li>
                            <a
                              href="/#flujos"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF]"
                            >
                              Automatización comercial
                            </a>
                          </li>
                          <li>
                            <a
                              href="/#contexto"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF]"
                            >
                              Reportes y analítica
                            </a>
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-3 border-r border-zinc-100 pr-5">
                        <p className="text-[11px] font-semibold tracking-[0.08em] text-zinc-400 uppercase">
                          Portales por Rol
                        </p>
                        <ul className="space-y-2.5 text-sm">
                          <li>
                            <Link
                              to="/admin"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF]"
                            >
                              Panel Administrador
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/employee"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF]"
                            >
                              Espacio Empleado
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/client"
                              onClick={() => setProductMenuOpen(false)}
                              className="block font-medium text-zinc-800 transition-colors hover:text-[#0066FF]"
                            >
                              Portal de Cliente
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-3">
                        <p className="text-[11px] font-semibold tracking-[0.08em] text-zinc-400 uppercase">
                          Seguridad
                        </p>
                        <a
                          href="/#portales"
                          onClick={() => setProductMenuOpen(false)}
                          className="group flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-zinc-50"
                        >
                          <CrmBrandIcon className="h-9 w-9 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-[#111318] group-hover:text-[#0066FF]">
                              RBAC y Auditoría
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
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
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318]"
              >
                Portales
              </a>
              <a
                href="/#flujos"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318]"
              >
                Soluciones
              </a>
              <a
                href="/#planes"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318]"
              >
                Precios
              </a>
              <a
                href="/#faq"
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[#111318]"
              >
                Preguntas
              </a>
            </nav>
          </div>

          {/* Right: Auth Actions matching monday CRM */}
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-zinc-500">
                  {user?.firstName} {user?.lastName}
                </span>
                <Link
                  to={dashboardPath}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111318] px-5 text-sm font-medium text-white transition-all hover:bg-zinc-800"
                >
                  Ir al Dashboard
                  <span aria-hidden="true">→</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:text-[#111318]"
                >
                  Iniciar sesión
                </Link>
                <a
                  href="/#portales"
                  className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-900 px-5 text-[14px] font-medium text-[#111318] transition-colors hover:bg-zinc-100"
                >
                  Ver portales
                </a>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111318] px-5 text-[14px] font-medium text-white transition-all hover:bg-zinc-800"
                >
                  Empezar ahora
                  <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-zinc-700 hover:bg-zinc-100 md:hidden"
          >
            {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1.5">
              <a
                href="/#beneficios"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Producto
              </a>
              <a
                href="/#portales"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Portales por rol
              </a>
              <a
                href="/#flujos"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Soluciones
              </a>
              <a
                href="/#planes"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Precios
              </a>
              <a
                href="/#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Preguntas frecuentes
              </a>
              <div className="mt-3 flex flex-col gap-2 border-t border-zinc-200 pt-3">
                {isAuthenticated ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-[#111318] px-4 py-2.5 text-center text-sm font-medium text-white"
                  >
                    Ir al Dashboard →
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-full border border-zinc-300 px-4 py-2.5 text-center text-sm font-medium text-[#111318]"
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-full bg-[#111318] px-4 py-2.5 text-center text-sm font-medium text-white"
                    >
                      Empezar ahora →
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

      {/* Clean Multi-Column White Footer (matching Frame 07) */}
      <footer className="border-t border-zinc-200 bg-white text-zinc-600">
        <div className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-6">
            <div className="col-span-2 space-y-4 lg:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <CrmBrandIcon className="h-7 w-7" />
                <span className="text-[19px] tracking-[-0.03em] text-[#111318]">
                  <strong className="font-bold">crm</strong>{' '}
                  <span className="font-normal text-zinc-700">Ventas</span>
                </span>
              </Link>
              <p className="max-w-xs text-sm leading-relaxed text-zinc-500">
                Plataforma comercial unificada para administrar clientes, pipeline de ventas,
                tareas, auditoría y portales por rol.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318]">Casos de uso</p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500">
                <li>
                  <a href="/#beneficios" className="transition-colors hover:text-[#111318]">
                    Gestión de leads
                  </a>
                </li>
                <li>
                  <a href="/#beneficios" className="transition-colors hover:text-[#111318]">
                    Cartera de clientes
                  </a>
                </li>
                <li>
                  <a href="/#flujos" className="transition-colors hover:text-[#111318]">
                    Pipeline de ventas
                  </a>
                </li>
                <li>
                  <a href="/#contexto" className="transition-colors hover:text-[#111318]">
                    Reportes ejecutivos
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318]">Portales</p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500">
                <li>
                  <Link to="/admin" className="transition-colors hover:text-[#111318]">
                    Administrador
                  </Link>
                </li>
                <li>
                  <Link to="/employee" className="transition-colors hover:text-[#111318]">
                    Empleado
                  </Link>
                </li>
                <li>
                  <Link to="/client" className="transition-colors hover:text-[#111318]">
                    Portal Cliente
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318]">Recursos</p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500">
                <li>
                  <a href="/#planes" className="transition-colors hover:text-[#111318]">
                    Planes y precios
                  </a>
                </li>
                <li>
                  <a href="/#testimonios" className="transition-colors hover:text-[#111318]">
                    Casos de éxito
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="transition-colors hover:text-[#111318]">
                    Preguntas frecuentes
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#111318]">Cuenta</p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-500">
                <li>
                  <Link to="/login" className="transition-colors hover:text-[#111318]">
                    Iniciar sesión
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition-colors hover:text-[#111318]">
                    Registrarse
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="transition-colors hover:text-[#111318]">
                    Recuperar clave
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-8 text-xs text-zinc-500 sm:flex-row">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-medium text-zinc-700">
                RBAC
              </span>
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-medium text-zinc-700">
                ISO 27001 Ready
              </span>
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-medium text-zinc-700">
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
