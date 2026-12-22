import { useState } from 'react';
import { Link } from 'react-router-dom';

export interface LandingHeroSectionProps {
  isAuthenticated: boolean;
  dashboardPath: string;
}

const USE_CASES = [
  { id: 'leads', label: 'Encontrar nuevos leads', icon: 'search' },
  { id: 'contacts', label: 'Gestionar contactos', icon: 'users' },
  { id: 'data', label: 'Mantener datos al día', icon: 'database' },
  { id: 'meetings', label: 'Preparar reuniones', icon: 'check' },
  { id: 'nurture', label: 'Seguimiento comercial', icon: 'flow' },
  { id: 'forecast', label: 'Pronosticar ventas', icon: 'target' },
  { id: 'rbac', label: 'Portales y roles', icon: 'grid' },
] as const;

function UseCaseIcon({ type }: { type: (typeof USE_CASES)[number]['icon'] }) {
  const cls = 'h-6 w-6 text-zinc-700 landing-dark:text-zinc-200';
  switch (type) {
    case 'search':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20L16.2 16.2" strokeLinecap="round" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3.5 19C3.5 15.8 6 14 9 14C12 14 14.5 15.8 14.5 19" strokeLinecap="round" />
          <path d="M16 11L18 13L21.5 9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'database':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6V12C5 13.7 8.1 15 12 15C15.9 15 19 13.7 19 12V6" />
          <path d="M5 12V18C5 19.7 8.1 21 12 21C15.9 21 19 19.7 19 18V12" />
        </svg>
      );
    case 'check':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <path d="M12 3L14.3 5.2L17.5 5.1L18.4 8.2L21 10.1L19.9 13.1L21 16.1L18.4 18L17.5 21.1L14.3 21L12 23.2L9.7 21L6.5 21.1L5.6 18L3 16.1L4.1 13.1L3 10.1L5.6 8.2L6.5 5.1L9.7 5.2L12 3Z" />
          <path d="M9 13L11 15L15.5 10.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'flow':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M8.5 11L15.5 7.2M8.5 13L15.5 16.8" strokeLinecap="round" />
        </svg>
      );
    case 'target':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={cls}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <path d="M16.75 13.5V20M13.5 16.75H20" strokeLinecap="round" />
        </svg>
      );
  }
}

export function LandingHeroSection({ isAuthenticated, dashboardPath }: LandingHeroSectionProps) {
  const [selectedCases, setSelectedCases] = useState<string[]>(['leads', 'contacts']);

  const toggleUseCase = (id: string): void => {
    setSelectedCases((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section
      data-gsap="hero-section"
      className="relative overflow-hidden bg-white pt-10 pb-16 transition-colors duration-300 sm:pt-14 sm:pb-20 landing-dark:bg-[#090A0F]"
    >
      {/* Subtle ambient glow visible in dark mode (faded cleanly at top so it blends seamlessly with the header) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_58%_42%_at_50%_30%,rgba(0,184,217,0.12),transparent_72%)] opacity-0 transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,transparent_0%,black_24%,black_100%)] landing-dark:opacity-100"
      />
      <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        {/* Floating 3D Character Avatars with cursor pointers (parallax + float via GSAP) */}
        <div
          aria-hidden="true"
          data-gsap="hero-float-tr"
          className="pointer-events-none absolute top-4 right-10 hidden xl:flex xl:flex-col xl:items-start"
        >
          <div className="relative">
            <img
              src="/landing/portal-admin.jpg"
              alt=""
              className="h-18 w-18 rounded-2xl object-cover shadow-[0_16px_34px_rgba(0,184,217,0.28)] ring-2 ring-white landing-dark:ring-white/20"
            />
            <svg
              viewBox="0 0 24 24"
              className="absolute -bottom-3 -left-5 h-5 w-5 text-[#64C7FF]"
              fill="currentColor"
            >
              <path d="M21 3L3 10.5L10.5 13.5L13.5 21L21 3Z" />
            </svg>
          </div>
        </div>

        <div
          aria-hidden="true"
          data-gsap="hero-float-ml"
          className="pointer-events-none absolute top-[210px] left-8 hidden xl:block"
        >
          <div className="relative">
            <img
              src="/landing/portal-employee.jpg"
              alt=""
              className="h-18 w-18 rounded-2xl object-cover shadow-[0_16px_34px_rgba(56,189,248,0.26)] ring-2 ring-white landing-dark:ring-white/20"
            />
            <svg
              viewBox="0 0 24 24"
              className="absolute -top-3 -right-5 h-5 w-5 rotate-12 text-[#38BDF8]"
              fill="currentColor"
            >
              <path d="M3 3L21 10.5L13.5 13.5L10.5 21L3 3Z" />
            </svg>
          </div>
        </div>

        <div
          aria-hidden="true"
          data-gsap="hero-float-mr"
          className="pointer-events-none absolute top-[235px] right-12 hidden xl:block"
        >
          <div className="relative">
            <img
              src="/landing/portal-client.jpg"
              alt=""
              className="h-18 w-18 rounded-full object-cover shadow-[0_16px_34px_rgba(245,158,11,0.28)] ring-4 ring-[#FFD100]"
            />
            <svg
              viewBox="0 0 24 24"
              className="absolute -top-3 -left-4 h-5 w-5 -rotate-45 text-[#F59E0B]"
              fill="currentColor"
            >
              <path d="M21 3L3 10.5L10.5 13.5L13.5 21L21 3Z" />
            </svg>
          </div>
        </div>

        {/* Centered Editorial Hero Copy */}
        <div className="mx-auto max-w-4xl text-center">
          <div data-gsap="hero-stagger" className="inline-flex items-center justify-center">
            <span className="inline-flex items-center rounded-full bg-[#F3F4F6] px-4 py-1.5 text-xs font-medium text-zinc-700 landing-dark:border landing-dark:border-white/10 landing-dark:bg-white/[0.06] landing-dark:text-zinc-200">
              El CRM comercial operativo en minutos
            </span>
          </div>

          <h1
            data-gsap="hero-stagger"
            className="mt-6 font-display text-4xl leading-[1.04] font-semibold tracking-[-0.035em] text-[#111318] sm:text-6xl lg:text-[68px] landing-dark:text-white"
          >
            Gestiona tus clientes,{' '}
            <span className="bg-gradient-to-r from-[#0085FF] via-[#00B8D9] to-[#00D2D2] bg-clip-text text-transparent">
              ventas y operaciones
            </span>
          </h1>

          <p
            data-gsap="hero-stagger"
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-[18px] landing-dark:text-zinc-400"
          >
            Acelera el crecimiento de tus ingresos con una plataforma CRM que reúne clientes,
            oportunidades, tareas, auditoría y portales por rol sin fricción.
          </p>
        </div>

        {/* Interactive Use-Case Selector Grid ("¿Qué quieres hacer con tu CRM?") */}
        <div className="mx-auto mt-10 max-w-5xl">
          <p
            data-gsap="hero-stagger"
            className="text-center text-xs font-semibold tracking-tight text-zinc-800 landing-dark:text-zinc-200"
          >
            ¿Qué quieres hacer con tu CRM?
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {USE_CASES.map((item) => {
              const checked = selectedCases.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-gsap="hero-usecase"
                  onClick={() => toggleUseCase(item.id)}
                  aria-pressed={checked}
                  className={`group relative flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-xl border p-3.5 text-center transition-all duration-150 hover:-translate-y-0.5 ${
                    checked
                      ? 'border-[#0099FF] bg-[#F2FAFF] shadow-[0_6px_20px_rgba(0,153,255,0.12)] landing-dark:border-[#00C8FF]/70 landing-dark:bg-[#0E2438] landing-dark:shadow-[0_8px_24px_rgba(0,184,217,0.18)]'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/70 landing-dark:border-white/10 landing-dark:bg-[#11141E] landing-dark:hover:border-white/20 landing-dark:hover:bg-[#161B28]'
                  }`}
                >
                  <span
                    className={`absolute top-2.5 left-2.5 flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors ${
                      checked
                        ? 'border-[#0099FF] bg-[#0099FF] text-white'
                        : 'border-zinc-300 bg-white landing-dark:border-white/20 landing-dark:bg-white/[0.04]'
                    }`}
                  >
                    {checked && (
                      <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3">
                        <path
                          d="M2.5 6.2L5 8.5L9.5 3.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <div className="mt-2">
                    <UseCaseIcon type={item.icon} />
                  </div>
                  <span className="mt-2.5 text-[12px] leading-snug font-medium text-zinc-700 landing-dark:text-zinc-200">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary Pill CTA */}
          <div data-gsap="hero-stagger" className="mt-8 flex flex-col items-center">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to={isAuthenticated ? dashboardPath : '/register'}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#111318] px-8 text-sm font-medium text-white shadow-[0_10px_25px_rgba(17,19,24,0.18)] transition-all hover:scale-[1.02] hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:shadow-[0_10px_30px_rgba(255,255,255,0.12)] landing-dark:hover:bg-zinc-200"
              >
                {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
                <span aria-hidden="true">→</span>
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-zinc-300 bg-white px-7 text-sm font-medium text-[#111318] transition-colors hover:border-zinc-900 hover:bg-zinc-50 landing-dark:border-white/20 landing-dark:bg-white/[0.04] landing-dark:text-white landing-dark:hover:border-white/40 landing-dark:hover:bg-white/10"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
            <p className="mt-3 text-xs text-zinc-500 landing-dark:text-zinc-400">
              Acceso completo por rol. Sin tarjeta de crédito requerida.
            </p>
          </div>
        </div>

        {/* Floating Lead Agent / Live CRM Preview Card */}
        <div data-gsap="hero-preview" className="mx-auto mt-12 max-w-4xl">
          <div className="overflow-hidden rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-[0_24px_70px_rgba(17,19,24,0.08)] sm:p-7 landing-dark:border-white/10 landing-dark:bg-[#11141E] landing-dark:shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
            <div className="grid items-center gap-6 md:grid-cols-12">
              <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[#E6F7FF] to-[#F5FBFF] p-5 md:col-span-5 landing-dark:border landing-dark:border-cyan-400/15 landing-dark:from-[#0E2436] landing-dark:to-[#101827]">
                <img
                  src="/landing/portal-admin.jpg"
                  alt="Asistente de Pipeline CRM"
                  className="h-18 w-18 shrink-0 rounded-2xl object-cover shadow-md"
                />
                <div>
                  <p className="font-display text-base font-semibold tracking-[-0.015em] text-[#111318] landing-dark:text-white">
                    Asistente de Pipeline
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-zinc-600 landing-dark:text-zinc-300">
                    Detectamos 20 oportunidades activas y $128,450 proyectados este trimestre. ¿Listo
                    para cerrar?
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 md:col-span-7">
                <div className="flex items-center justify-between font-mono text-[11px] font-semibold tracking-[0.06em] text-zinc-500 uppercase landing-dark:text-zinc-400">
                  <span>Oportunidades recientes</span>
                  <span className="text-[#0085FF] landing-dark:text-[#00D2D2]">Tiempo real</span>
                </div>
                {[
                  {
                    company: 'Grupo Aurum Fintech',
                    owner: 'Sofía Comercial',
                    stage: 'Ganada',
                    amount: '$54,000',
                    pill: 'bg-emerald-100 text-emerald-800 landing-dark:bg-emerald-500/20 landing-dark:text-emerald-300',
                  },
                  {
                    company: 'Meridiano Cloud S.A.S.',
                    owner: 'Marcos Ramírez',
                    stage: 'Negociación',
                    amount: '$42,000',
                    pill: 'bg-sky-100 text-sky-800 landing-dark:bg-sky-500/20 landing-dark:text-sky-300',
                  },
                  {
                    company: 'Andes Tech S.A.S.',
                    owner: 'Sofía Comercial',
                    stage: 'Propuesta',
                    amount: '$32,450',
                    pill: 'bg-amber-100 text-amber-800 landing-dark:bg-amber-500/20 landing-dark:text-amber-300',
                  },
                ].map((deal) => (
                  <div
                    key={deal.company}
                    className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/80 px-4 py-2.5 text-[13px] landing-dark:border-white/[0.07] landing-dark:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold tracking-[-0.01em] text-[#111318] landing-dark:text-zinc-100">
                        {deal.company}
                      </p>
                      <p className="text-[11px] text-zinc-500 landing-dark:text-zinc-400">
                        {deal.owner}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${deal.pill}`}
                      >
                        {deal.stage}
                      </span>
                      <span className="font-semibold text-[#111318] tabular-nums landing-dark:text-white">
                        {deal.amount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Social Proof / Infinite Hover-Pausing Brand Carousel */}
        <div data-gsap="reveal-up" className="mx-auto mt-14 max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 landing-dark:text-zinc-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF492C] text-[10px] font-bold text-white">
              G
            </span>
            <span className="font-semibold text-[#111318] landing-dark:text-white">4.8</span>
            <span className="tracking-tight text-[#FFB800]" aria-hidden="true">
              ★★★★★
            </span>
            <span>Elegido por equipos comerciales modernos</span>
          </div>

          <div
            className="logo-marquee-viewport relative mt-7 overflow-hidden py-2"
            aria-label="Empresas que confían en CRM Ventas"
          >
            {/* Soft left & right edge fade masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-white via-white/85 to-transparent landing-dark:from-[#090A0F] landing-dark:via-[#090A0F]/85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-white via-white/85 to-transparent landing-dark:from-[#090A0F] landing-dark:via-[#090A0F]/85"
            />

            <div className="animate-logo-marquee items-center">
              {[0, 1].map((trackIdx) => (
                <div
                  key={trackIdx}
                  aria-hidden={trackIdx === 1}
                  className="flex shrink-0 items-center gap-12 pr-12"
                >
                  {[
                    {
                      name: 'AURUM FINTECH',
                      cls: 'font-display text-sm font-bold tracking-[0.06em] text-zinc-800 landing-dark:text-zinc-200',
                    },
                    {
                      name: 'Meridiano',
                      cls: 'font-serif text-lg font-semibold italic text-zinc-700 landing-dark:text-zinc-300',
                    },
                    {
                      name: 'ANDES TECH',
                      cls: 'text-sm font-bold tracking-[0.18em] text-zinc-800 landing-dark:text-zinc-200',
                    },
                    {
                      name: 'Solstice',
                      cls: 'font-display text-base font-semibold tracking-tight text-zinc-700 landing-dark:text-zinc-300',
                    },
                    {
                      name: 'VÉRTICE',
                      cls: 'text-sm font-bold tracking-[0.2em] text-zinc-800 landing-dark:text-zinc-200',
                    },
                    {
                      name: 'NOVA ENERGÍA',
                      cls: 'font-mono text-xs font-semibold tracking-[0.14em] text-zinc-700 landing-dark:text-zinc-300',
                    },
                    {
                      name: 'PACÍFICO B2B',
                      cls: 'font-display text-sm font-bold tracking-[0.08em] text-zinc-800 landing-dark:text-zinc-200',
                    },
                    {
                      name: 'ATLAS CLOUD',
                      cls: 'text-sm font-semibold tracking-[0.16em] text-zinc-700 landing-dark:text-zinc-300',
                    },
                  ].map((brand) => (
                    <span
                      key={`${trackIdx}-${brand.name}`}
                      className={`inline-flex cursor-default items-center rounded-full border border-transparent px-4 py-1.5 whitespace-nowrap opacity-80 transition-all duration-200 hover:border-zinc-200 hover:bg-zinc-50 hover:opacity-100 landing-dark:hover:border-white/15 landing-dark:hover:bg-white/[0.05] ${brand.cls}`}
                    >
                      {brand.name}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
