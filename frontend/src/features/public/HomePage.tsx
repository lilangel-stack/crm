import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../../app/providers/auth.context';
import { useAuth } from '../../app/providers/useAuth';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ArrowRightIcon, CheckCircleIcon, LayoutDashboardIcon } from '../../components/ui/Icons';
import { useHealthStatus } from '../../hooks/useHealthStatus';
import { AureonHeroSection } from './AureonHeroSection';

const sculpturalCapabilities = [
  {
    number: '01',
    title: 'Gestión de Clientes',
    eyebrow: 'CARTERA SIN FRICCIONES',
    description:
      'Unifica perfiles empresariales e individuales, asignaciones a ejecutivos comerciales e historial completo bajo políticas anti-IDOR.',
    image: '/hero/sculpt-coin.jpg',
    alt: 'Escultura en oro y mármol de moneda comercial',
  },
  {
    number: '02',
    title: 'Roles y Permisos',
    eyebrow: 'MÍNIMO PRIVILEGIO EN SERVIDOR',
    description:
      'Control de acceso granular RBAC verificado en cada endpoint NestJS con separación estricta entre administradores, empleados y clientes.',
    image: '/hero/sculpt-key.jpg',
    alt: 'Escultura en oro y mármol de llave clásica',
  },
  {
    number: '03',
    title: 'Auditoría Inmutable',
    eyebrow: 'TRAZABILIDAD EN TIEMPO REAL',
    description:
      'Cada inicio de sesión, cambio de permisos, asignación o ajuste global queda registrado en un libro mayor append-only en PostgreSQL.',
    image: '/hero/sculpt-quill.jpg',
    alt: 'Escultura en oro y mármol de pluma editorial',
  },
  {
    number: '04',
    title: 'Pipeline y Conectividad',
    eyebrow: 'VENTAS, TAREAS Y ACTIVIDADES',
    description:
      'Conecta oportunidades por etapa, seguimiento de tareas, notificaciones privadas e interacciones con visibilidad controlada para clientes.',
    image: '/hero/sculpt-knot.jpg',
    alt: 'Escultura en oro y mármol de nudo geométrico',
  },
];

const rolePortals = [
  {
    id: 'ADMIN',
    label: 'Administrador',
    badgeVariant: 'info' as const,
    summary:
      'Control global sobre usuarios, empleados, clientes, matriz de roles y permisos, reportes ejecutivos, auditoría y configuración del sistema.',
    highlights: [
      'Gestión integral de usuarios, roles personalizados y matriz RBAC',
      'Supervisión de cartera global, oportunidades y analítica consolidada',
      'Consulta de auditoría inmutable y parámetros globales del sistema',
    ],
    to: '/admin',
  },
  {
    id: 'EMPLOYEE',
    label: 'Empleado',
    badgeVariant: 'success' as const,
    summary:
      'Espacio operativo enfocado exclusivamente en los clientes asignados a tu perfil, oportunidades comerciales, tareas diarias e indicadores.',
    highlights: [
      'Aislamiento automático de cartera a clientes asignados',
      'Seguimiento de oportunidades por etapa y registro de interacciones',
      'Control granular de visibilidad de actividades hacia cada cliente',
    ],
    to: '/employee',
  },
  {
    id: 'CLIENT',
    label: 'Cliente',
    badgeVariant: 'neutral' as const,
    summary:
      'Portal autoservicio privado con acceso restringido únicamente a la información de su propia cuenta, ejecutivo asignado y actividades visibles.',
    highlights: [
      'Actualización segura de perfil y cambio de contraseña autenticado',
      'Historial exclusivo de actividades compartidas y notificaciones',
      'Protección estricta anti-IDOR validada en el backend',
    ],
    to: '/client',
  },
];

const securityQuotes = [
  {
    quote:
      'La autorización nunca depende solo de la interfaz: cada solicitud valida sesión JWT, permisos granulares RBAC y propiedad del recurso en PostgreSQL.',
    author: 'Arquitectura RBAC + Anti-IDOR',
    role: 'Módulos Auth, Roles y Customers · NestJS',
    tag: 'MÍNIMO PRIVILEGIO',
  },
  {
    quote:
      'Sesiones protegidas con Argon2id, tokens de acceso de corta duración en memoria y refresh tokens rotatorios en cookies HttpOnly con detección de reutilización.',
    author: 'Motor de Sesiones Seguras',
    role: 'Rotación de familia de tokens · Cookie HttpOnly',
    tag: 'SESIONES ROTATORIAS',
  },
  {
    quote:
      'Cada operación sensible —desde cambios de rol hasta actualizaciones de configuración— se registra de forma inmutable para cumplimiento y trazabilidad.',
    author: 'Auditoría Append-Only',
    role: 'Registro inmutable en PostgreSQL + Prisma ORM',
    tag: 'CUMPLIMIENTO Y TRAZABILIDAD',
  },
];

const roleWidgetRows = [
  { code: 'ADMIN', name: 'Panel Ejecutivo Global', status: '27 permisos' },
  { code: 'EMP', name: 'Cartera Comercial Asignada', status: 'Scope aislado' },
  { code: 'CLI', name: 'Portal Autoservicio Cliente', status: 'Anti-IDOR' },
  { code: 'AUD', name: 'Libro Mayor Append-Only', status: 'Inmutable' },
];

export function HomePage() {
  const { data: health, loading, error } = useHealthStatus();
  const { user, isAuthenticated, logout } = useAuth();
  const dashboardPath = user ? getDefaultRouteForRoles(user.roles) : '/login';

  const [activeRoleTab, setActiveRoleTab] = useState<'ADMIN' | 'EMPLOYEE' | 'CLIENT'>('ADMIN');
  const [quoteIndex, setQuoteIndex] = useState(0);

  const selectedPortal = rolePortals.find((r) => r.id === activeRoleTab) ?? rolePortals[0];
  const currentQuote = securityQuotes[quoteIndex];

  const handlePrevQuote = (): void => {
    setQuoteIndex((prev) => (prev === 0 ? securityQuotes.length - 1 : prev - 1));
  };

  const handleNextQuote = (): void => {
    setQuoteIndex((prev) => (prev + 1) % securityQuotes.length);
  };

  return (
    <div className="bg-[#08080a] text-zinc-100">
      {/* 1 & 2. Aureon-style Interactive Hero + Framed Dashboard Perspective (0:00 - 0:09) */}
      <AureonHeroSection
        health={health}
        loadingHealth={loading}
        healthError={error}
        isAuthenticated={isAuthenticated}
        dashboardPath={dashboardPath}
      />

      {/* 2B. Two-column Atmospheric Split Cards with Floating Obsidian Widgets (0:10 - 0:11) */}
      <section className="border-b border-white/[0.07] bg-[#08080a]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-16">
          {/* Left Atmospheric Card */}
          <div className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0f0f12] p-7 sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(217,164,65,0.16),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(113,113,122,0.14),transparent_55%)]"
            />
            <div className="relative z-10 mx-auto my-auto w-full max-w-sm rounded-xl border border-white/[0.10] bg-[#0b0b0d]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-1">
              <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                  MATRIZ DE ACCESO RBAC
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <ul className="space-y-2">
                {roleWidgetRows.map((row) => (
                  <li
                    key={row.code}
                    className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-xs transition-colors hover:border-white/[0.12] hover:bg-white/[0.05]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="rounded border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                        {row.code}
                      </span>
                      <span className="font-medium text-zinc-200">{row.name}</span>
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">{row.status}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-8">
              <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                // ACCESO MULTI-ROL
              </p>
              <h3 className="mt-1.5 font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                Múltiples roles.
                <span className="block text-zinc-400">Una experiencia fluida.</span>
              </h3>
            </div>
          </div>

          {/* Right Atmospheric Card */}
          <div className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0f0f12] p-7 sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_22%,rgba(250,224,150,0.14),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(63,63,70,0.18),transparent_55%)]"
            />
            <div className="relative z-10 mx-auto my-auto w-full max-w-sm rounded-xl border border-white/[0.10] bg-[#0b0b0d]/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                <span>PIPELINE ACTIVO</span>
                <span className="text-emerald-400">+24.6% TRIMESTRAL</span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-white tabular-nums">
                $59,752 <span className="text-xs font-normal text-zinc-500">USD</span>
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-3.5 text-xs">
                <div>
                  <p className="text-zinc-500">Propuesta</p>
                  <p className="mt-0.5 font-semibold text-zinc-200 tabular-nums">$34,200</p>
                </div>
                <div>
                  <p className="text-zinc-500">Negociación</p>
                  <p className="mt-0.5 font-semibold text-amber-200 tabular-nums">$25,552</p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8">
              <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                // VISIBILIDAD COMERCIAL
              </p>
              <h3 className="mt-1.5 font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                Adelántate a cada
                <span className="block text-zinc-400">movimiento de tu pipeline.</span>
              </h3>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Editorial Connectivity & Login / Register Access Section (0:12 - 0:13) */}
      <section id="acceso" className="border-b border-white/[0.07] bg-[#0a0a0c]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
              // Acceso y Onboarding
            </p>
            <h2 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Convertimos la complejidad comercial en{' '}
              <span className="text-zinc-400">conectividad fluida</span>
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Inicia sesión con tu cuenta o regístrate como cliente para ingresar de inmediato a tu
              dashboard personalizado. Todo bajo una arquitectura limpia, rápida y verificada en
              servidor.
            </p>

            {/* 3-step visual flow pill tracker */}
            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] text-zinc-400">
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-white">
                01. Inicio
              </span>
              <span aria-hidden="true">→</span>
              <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-amber-200">
                02. Iniciar sesión / Registrarse
              </span>
              <span aria-hidden="true">→</span>
              <span className="rounded-full border border-white/10 bg-[#111113] px-3 py-1">
                03. Dashboard
              </span>
            </div>

            {isAuthenticated && user ? (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5">
                <div className="flex items-center gap-3">
                  <LayoutDashboardIcon className="h-5 w-5 shrink-0 text-emerald-400" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      Sesión activa: {user.firstName} {user.lastName} ({user.email})
                    </p>
                    <p className="text-xs text-zinc-300">
                      Continúa directamente a tu dashboard o cierra sesión para cambiar de cuenta.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    to={dashboardPath}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 font-mono text-xs font-medium tracking-[0.14em] text-zinc-950 uppercase transition-colors hover:bg-zinc-200"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                    Ir al Dashboard
                  </Link>
                  <Button
                    variant="outline"
                    size="md"
                    className="rounded-full"
                    onClick={() => void logout()}
                  >
                    Cambiar cuenta
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/login"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-950 uppercase transition-all hover:scale-[1.02] hover:bg-zinc-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-200 uppercase transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>

          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#08080a]">
              <img
                src="/hero/scholar-laptop.jpg"
                alt="Figura clásica revisando dashboard moderno del CRM"
                className="h-full w-full object-cover mix-blend-lighten"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Sculptural 2x2 Architectural Grid 01 - 04 (0:14 - 0:18) */}
      <section id="caracteristicas" className="border-b border-white/[0.07] bg-[#08080a]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                // Capacidades del Monolito Modular
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Cuatro pilares diseñados para escalar
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Separación estricta en 4 capas por dominio: presentación, aplicación, dominio e
              infraestructura.
            </p>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] sm:grid-cols-2 lg:gap-px">
            {sculpturalCapabilities.map((item) => (
              <article
                key={item.number}
                className="group flex flex-col justify-between bg-[#0c0c0f] p-8 transition-colors hover:bg-[#101014] sm:p-10"
              >
                <div>
                  <span className="font-mono text-xs text-zinc-500">{item.number}</span>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                    {item.title}
                  </h3>
                </div>

                <div className="my-8 flex items-center justify-center">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="h-52 w-52 object-contain mix-blend-lighten transition-transform duration-500 ease-out group-hover:scale-105 sm:h-60 sm:w-60"
                  />
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-amber-200/80 uppercase">
                    {item.eyebrow}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Classical Pedestal, Impact Metrics & Role Portals (0:19 - 0:21) */}
      <section id="roles" className="border-b border-white/[0.07] bg-[#0a0a0c]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="relative flex justify-center lg:col-span-5">
            <img
              src="/hero/column-coin.jpg"
              alt="Columna clásica corintia sosteniendo moneda dorada"
              className="w-full max-w-sm rounded-2xl object-contain mix-blend-lighten"
            />
          </div>

          <div className="space-y-8 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                // CRM en Números y Portales por Rol
              </p>
              <h2 className="mt-3 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Impulsando ventas trazables, clientes protegidos y operación centralizada en una
                sola arquitectura.
              </h2>
            </div>

            {/* Oversized editorial metrics (exact homage to 5M+ / 600K+ at 0:21) */}
            <div className="grid grid-cols-1 gap-6 border-y border-white/[0.08] py-7 sm:grid-cols-3">
              <div>
                <p className="font-display text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                  14+
                </p>
                <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                  Módulos CRM integrados
                </p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                  3
                </p>
                <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                  Portales dedicados por rol
                </p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                  100%
                </p>
                <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                  RBAC verificado en backend
                </p>
              </div>
            </div>

            {/* Interactive Role Portal Explorer */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-6">
              <div className="flex flex-wrap items-center gap-2">
                {rolePortals.map((portal) => {
                  const active = portal.id === activeRoleTab;
                  return (
                    <button
                      key={portal.id}
                      type="button"
                      onClick={() => setActiveRoleTab(portal.id as 'ADMIN' | 'EMPLOYEE' | 'CLIENT')}
                      className={`cursor-pointer rounded-full px-4 py-1.5 font-mono text-xs tracking-wider uppercase transition-all ${
                        active
                          ? 'bg-white font-semibold text-zinc-950'
                          : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      {portal.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold tracking-tight text-white">
                    Portal de {selectedPortal.label}
                  </h3>
                  <Badge variant={selectedPortal.badgeVariant}>{selectedPortal.label}</Badge>
                </div>
                <p className="text-sm leading-relaxed text-zinc-400">{selectedPortal.summary}</p>
                <ul className="space-y-2 text-sm text-zinc-300">
                  {selectedPortal.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Link
                    to={selectedPortal.to}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-white uppercase transition-colors hover:text-amber-200"
                  >
                    Acceder a {selectedPortal.label}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Editorial Security & Trust Quote Showcase (0:22 - 0:24) */}
      <section id="seguridad" className="border-b border-white/[0.07] bg-[#08080a]">
        <div className="mx-auto grid max-w-7xl items-stretch gap-8 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Chiaroscuro Framed Panel */}
          <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101014] p-8 lg:col-span-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_25%,rgba(217,164,65,0.22),transparent_60%)]"
            />
            <div className="relative z-10">
              <Badge variant="success" dot>
                Seguridad por diseño
              </Badge>
            </div>
            <div className="relative z-10 mt-16">
              <p className="font-mono text-[10px] tracking-[0.22em] text-zinc-400 uppercase">
                // GARANTÍA ARQUITECTÓNICA
              </p>
              <h2 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                Confianza construida para equipos que avanzan.
              </h2>
            </div>
          </div>

          {/* Right Editorial Pull-Quote Carousel */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0e0e11] p-8 sm:p-10 lg:col-span-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-5xl leading-none font-bold text-zinc-600 select-none">
                  “
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-amber-200 uppercase">
                  {currentQuote.tag}
                </span>
              </div>
              <blockquote className="mt-3 font-display text-xl leading-snug font-medium tracking-[-0.01em] text-white sm:text-2xl">
                {currentQuote.quote}
              </blockquote>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
              <div>
                <p className="text-sm font-semibold text-white">{currentQuote.author}</p>
                <p className="text-xs text-zinc-500">{currentQuote.role}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevQuote}
                  aria-label="Anterior principio de seguridad"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-sm text-zinc-300 transition-colors hover:bg-white hover:text-zinc-950"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={handleNextQuote}
                  aria-label="Siguiente principio de seguridad"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-sm text-zinc-300 transition-colors hover:bg-white hover:text-zinc-950"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final Editorial CTA Banner with Keystone Arch Artwork (0:25 - 0:29) */}
      <section className="relative overflow-hidden bg-[#0a0a0c]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(217,164,65,0.10),transparent_60%)]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
              // Comenzar Ahora
            </p>
            <h2 className="font-display text-4xl leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Construyamos una base más sólida para{' '}
              <span className="bg-gradient-to-r from-zinc-200 via-amber-100/90 to-zinc-400 bg-clip-text text-transparent">
                tu futuro comercial
              </span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
              Ingresa a tu cuenta o registra un nuevo perfil de cliente y comienza a operar con
              trazabilidad completa en segundos.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={isAuthenticated ? dashboardPath : '/login'}
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-950 uppercase transition-all hover:scale-[1.02] hover:bg-zinc-200"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                {isAuthenticated ? 'Ir al Dashboard' : 'Iniciar sesión'}
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-200 uppercase transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                >
                  Registrarse
                </Link>
              )}
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <img
              src="/hero/arch-hand.jpg"
              alt="Mano clásica colocando la piedra clave dorada sobre un arco"
              className="w-full rounded-2xl object-contain mix-blend-lighten"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
