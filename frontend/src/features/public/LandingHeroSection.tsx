import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export interface LandingHeroSectionProps {
  isAuthenticated: boolean;
  dashboardPath: string;
}

function MiniBrandMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect width="24" height="24" rx="6" fill="url(#crm-hero-mark)" />
      <path
        d="M6.5 16V8.5L12 13.5L17.5 8.5V16"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id="crm-hero-mark"
          x1="0"
          y1="0"
          x2="24"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60A5FA" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function LandingHeroSection({ isAuthenticated, dashboardPath }: LandingHeroSectionProps) {
  const navigate = useNavigate();
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedTeamSize, setSelectedTeamSize] = useState('');
  const [selectedTimeline, setSelectedTimeline] = useState('');

  const primaryCtaPath = isAuthenticated ? dashboardPath : '/register';

  const handleQuickStart = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isAuthenticated) {
      navigate(dashboardPath);
      return;
    }
    const params = new URLSearchParams();
    if (selectedModule) params.set('module', selectedModule);
    if (selectedTeamSize) params.set('team', selectedTeamSize);
    if (selectedTimeline) params.set('timeline', selectedTimeline);
    const query = params.toString();
    navigate(query ? `/register?${query}` : '/register');
  };

  return (
    <section
      data-gsap="hero-section"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#F4F7FE] to-[#F5F7FD] pt-8 pb-14 transition-colors duration-300 sm:pt-12 sm:pb-20 lg:pt-14 landing-dark:bg-[#090A0F] landing-dark:bg-none"
    >
      {/* Ethereal radial background glow (masked at top & bottom to prevent any edge seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_22%,black_84%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_22%,black_84%,transparent_100%)]"
      >
        <div className="absolute top-6 right-[-6%] h-[560px] w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(96,165,250,0.22),rgba(191,219,254,0.12)_48%,transparent_72%)] blur-2xl landing-dark:bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.18),rgba(37,99,235,0.06)_48%,transparent_70%)]" />
        <div className="absolute bottom-8 left-[-8%] h-[400px] w-[500px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(199,210,254,0.24),transparent_70%)] blur-3xl landing-dark:bg-[radial-gradient(ellipse_at_center,rgba(30,64,175,0.12),transparent_70%)]" />
      </div>

      <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        {/* Main Asymmetric 2-Column Hero */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN: Editorial Copy, Dual Pill CTAs & Social Proof */}
          <div className="relative z-20 lg:col-span-5">
            <p
              data-gsap="hero-stagger"
              className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.16em] text-zinc-400 uppercase landing-dark:text-zinc-500"
            >
              <span>Leads</span>
              <span aria-hidden="true" className="text-zinc-300 landing-dark:text-zinc-600">
                →
              </span>
              <span>Ventas</span>
              <span aria-hidden="true" className="text-zinc-300 landing-dark:text-zinc-600">
                →
              </span>
              <span>Impacto real</span>
            </p>

            <h1
              data-gsap="hero-stagger"
              className="mt-5 font-display text-[40px] leading-[1.03] font-semibold tracking-[-0.04em] text-[#111318] sm:text-[52px] lg:text-[54px] xl:text-[60px] landing-dark:text-white"
            >
              Gestiona tus
              <br />
              clientes, ventas
              <br />y operaciones<span className="text-[#3B82F6]">.</span>
            </h1>

            <p
              data-gsap="hero-stagger"
              className="mt-6 max-w-[440px] text-[15px] leading-[1.65] text-zinc-500 sm:text-[16px] landing-dark:text-zinc-400"
            >
              CRM Ventas es una plataforma comercial modular que ayuda a equipos ambiciosos a
              organizar clientes, cerrar oportunidades y escalar operaciones con control por rol.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div data-gsap="hero-stagger" className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={primaryCtaPath}
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#111318] px-7 text-[14px] font-medium text-white shadow-[0_14px_30px_rgba(17,19,24,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:shadow-[0_12px_30px_rgba(255,255,255,0.12)] landing-dark:hover:bg-zinc-200"
              >
                {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
                <span aria-hidden="true">→</span>
              </Link>

              {isAuthenticated ? (
                <a
                  href="#beneficios"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full border border-zinc-200/90 bg-white px-6 text-[14px] font-medium text-[#111318] shadow-[0_6px_20px_rgba(17,19,24,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-white landing-dark:hover:bg-white/10"
                >
                  <span>Explorar módulos</span>
                  <svg
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-2.5 w-2.5"
                  >
                    <path d="M3 2.2L9.8 6L3 9.8V2.2Z" />
                  </svg>
                </a>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full border border-zinc-200/90 bg-white px-6 text-[14px] font-medium text-[#111318] shadow-[0_6px_20px_rgba(17,19,24,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-white landing-dark:hover:bg-white/10"
                >
                  <span>Iniciar sesión</span>
                  <svg
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-2.5 w-2.5"
                  >
                    <path d="M3 2.2L9.8 6L3 9.8V2.2Z" />
                  </svg>
                </Link>
              )}
            </div>

            {/* Overlapping Avatars Social Proof */}
            <div data-gsap="hero-stagger" className="mt-9 flex items-center gap-4">
              <div className="flex items-center -space-x-2.5">
                {[
                  { src: '/landing/portal-admin.jpg', alt: 'Directora comercial' },
                  { src: '/landing/portal-employee.jpg', alt: 'Ejecutivo de cuentas' },
                  { src: '/landing/portal-client.jpg', alt: 'Cliente corporativo' },
                  { src: '/landing/context-agent.png', alt: 'Líder de operaciones' },
                ].map((avatar) => (
                  <img
                    key={avatar.src}
                    src={avatar.src}
                    alt={avatar.alt}
                    className="h-10 w-10 rounded-full bg-[#E8F1FE] object-cover object-top ring-[2.5px] ring-white shadow-xs landing-dark:bg-[#162038] landing-dark:ring-[#0B0F1A]"
                  />
                ))}
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E9EEF9] text-xs font-semibold text-[#111318] ring-[2.5px] ring-white landing-dark:bg-[#1B2338] landing-dark:text-zinc-200 landing-dark:ring-[#0B0F1A]">
                  +2
                </span>
              </div>

              <div className="text-xs leading-snug">
                <p className="font-semibold text-[#111318] landing-dark:text-white">
                  Confiado por +200 equipos
                </p>
                <p className="text-zinc-500 landing-dark:text-zinc-400">
                  desde startups hasta empresas globales
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Layered 3D Glass Ribbon + Tilted Dashboard + Assistant Card + Mobile Phone */}
          <div className="relative z-10 lg:col-span-7">
            <div className="relative mx-auto min-h-[440px] max-w-[700px] sm:min-h-[510px] lg:min-h-[525px]">
              {/* Translucent 3D Frosted Glass Ribbon Backdrop (seamless zero-edge mask in light & dark modes) */}
              <div
                aria-hidden="true"
                data-gsap="hero-ribbon"
                className="pointer-events-none absolute -inset-x-12 -top-16 -bottom-12 flex items-center justify-center select-none [mask-image:radial-gradient(ellipse_50%_48%_at_50%_50%,black_25%,transparent_72%)] [-webkit-mask-image:radial-gradient(ellipse_50%_48%_at_50%_50%,black_25%,transparent_72%)]"
              >
                <img
                  src="/landing/hero-glass-ribbon.jpg"
                  alt=""
                  className="h-full w-full scale-[1.08] object-contain opacity-95 mix-blend-multiply landing-dark:opacity-55 landing-dark:invert landing-dark:hue-rotate-180 landing-dark:brightness-[0.86] landing-dark:contrast-[1.35] landing-dark:mix-blend-screen"
                />
              </div>

              {/* Handwritten Annotation: Top-Right */}
              <div
                aria-hidden="true"
                data-gsap="hero-float-note"
                className="pointer-events-none absolute -top-3 right-0 z-30 hidden select-none sm:block lg:right-2"
              >
                <p className="font-hand text-right text-[21px] leading-[1.02] text-slate-400/90 landing-dark:text-slate-400/75">
                  Datos
                  <br />
                  en ingresos
                </p>
                <svg
                  viewBox="0 0 64 42"
                  fill="none"
                  className="-mt-1 -ml-8 h-9 w-14 text-slate-400/80"
                >
                  <path
                    d="M54 6C34 7 20 15 11 32"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 24L10.5 33L18.5 29"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* TILTED DESKTOP CRM DASHBOARD MOCKUP (outer GSAP wrapper, inner CSS rotation, borderless glass) */}
              <div
                data-gsap="hero-dashboard"
                className="relative z-20 mx-auto mt-6 w-full max-w-[535px] lg:mr-20 lg:ml-0"
              >
                <div className="origin-center rounded-[24px] bg-white/90 p-3.5 shadow-[0_32px_90px_rgba(32,62,130,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-transform duration-500 ease-out hover:rotate-[1.5deg] sm:p-4 lg:rotate-[3.5deg] landing-dark:bg-[#121829]/82 landing-dark:shadow-[0_32px_95px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.09)]">
                  <div className="grid grid-cols-12 gap-3">
                    {/* Mini Sidebar */}
                    <aside className="col-span-3 hidden flex-col justify-between border-r border-zinc-100 pr-2.5 sm:flex landing-dark:border-white/[0.07]">
                      <div>
                        <div className="flex items-center gap-1.5 px-1.5 py-1">
                          <MiniBrandMark className="h-4 w-4 shrink-0" />
                          <span className="truncate font-display text-[11px] font-bold tracking-tight text-[#111318] landing-dark:text-white">
                            crmVentas
                          </span>
                        </div>

                        <ul className="mt-4 space-y-1 text-[10px] font-medium">
                          {[
                            { label: 'Inicio', active: true },
                            { label: 'Analítica', active: false },
                            { label: 'Clientes', active: false },
                            { label: 'Ventas', active: false },
                            { label: 'Equipo', active: false },
                            { label: 'Ajustes', active: false },
                          ].map((nav) => (
                            <li
                              key={nav.label}
                              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${
                                nav.active
                                  ? 'bg-[#EEF4FF] font-semibold text-[#2563EB] landing-dark:bg-blue-500/20 landing-dark:text-blue-300'
                                  : 'text-zinc-400 landing-dark:text-zinc-500'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  nav.active
                                    ? 'bg-[#2563EB] landing-dark:bg-blue-400'
                                    : 'bg-zinc-300 landing-dark:bg-zinc-600'
                                }`}
                              />
                              <span>{nav.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </aside>

                    {/* Main Dashboard Canvas */}
                    <div className="col-span-12 space-y-3 sm:col-span-9">
                      {/* Top Greeting Bar */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-zinc-400 landing-dark:text-zinc-500">
                            Buenos días,
                          </p>
                          <p className="font-display text-[16px] leading-tight font-semibold tracking-tight text-[#111318] sm:text-[18px] landing-dark:text-white">
                            Impulsemos tu pipeline.
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 pt-0.5 text-zinc-400">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-50 landing-dark:bg-white/[0.06]">
                            <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                              <circle
                                cx="7"
                                cy="7"
                                r="4.5"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <path
                                d="M10.5 10.5L13.5 13.5"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                              />
                            </svg>
                          </span>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-50 landing-dark:bg-white/[0.06]">
                            <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                              <path
                                d="M8 2.5C5.8 2.5 4.5 4 4.5 6.2V8.8L3.3 10.6H12.7L11.5 8.8V6.2C11.5 4 10.2 2.5 8 2.5Z"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                            </svg>
                          </span>
                          <img
                            src="/landing/portal-admin.jpg"
                            alt=""
                            className="h-6 w-6 rounded-full object-cover ring-1 ring-zinc-200 landing-dark:ring-white/20"
                          />
                        </div>
                      </div>

                      {/* 3 KPI Stat Mini-Cards */}
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Clientes activos', value: '24.8K', delta: '↗ +12%' },
                          { label: 'Deals activos', value: '18', delta: '↗ +4' },
                          { label: 'Actividades', value: '8.4K', delta: '↗ +18%' },
                        ].map((kpi) => (
                          <div
                            key={kpi.label}
                            className="rounded-xl border border-zinc-100 bg-[#FAFBFD] px-2.5 py-2 landing-dark:border-white/[0.07] landing-dark:bg-white/[0.03]"
                          >
                            <p className="truncate text-[9px] text-zinc-400 landing-dark:text-zinc-500">
                              {kpi.label}
                            </p>
                            <p className="mt-1 font-display text-[15px] font-bold tracking-tight text-[#111318] tabular-nums sm:text-[17px] landing-dark:text-white">
                              {kpi.value}
                            </p>
                            <p className="mt-0.5 text-[9px] font-semibold text-[#2563EB] landing-dark:text-blue-400">
                              {kpi.delta}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Bottom 2-Card Row: Spline Growth Chart + Obsidian 3D Orb Card */}
                      <div className="grid grid-cols-12 gap-2.5">
                        {/* Growth Area Chart Card */}
                        <div className="col-span-7 rounded-2xl border border-zinc-100 bg-[#FAFBFD] p-3 landing-dark:border-white/[0.07] landing-dark:bg-white/[0.03]">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-semibold text-[#111318] landing-dark:text-zinc-100">
                              Crecimiento
                            </span>
                            <span className="rounded-full border border-zinc-200/80 bg-white px-2 py-0.5 text-[8.5px] font-medium text-zinc-500 landing-dark:border-white/10 landing-dark:bg-white/[0.05] landing-dark:text-zinc-400">
                              Últimos 6 meses ⌄
                            </span>
                          </div>

                          <div className="relative mt-2">
                            <span className="absolute top-1.5 right-6 z-10 rounded-full bg-[#3B82F6] px-2 py-0.5 text-[8.5px] font-semibold text-white shadow-[0_6px_14px_rgba(59,130,246,0.45)]">
                              +220%
                            </span>
                            <svg
                              viewBox="0 0 220 96"
                              className="h-[88px] w-full overflow-visible"
                              aria-label="Curva de crecimiento comercial"
                            >
                              <defs>
                                <linearGradient id="hero-growth-fill" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.01" />
                                </linearGradient>
                              </defs>
                              <path
                                d="M 4 78 C 26 78, 32 52, 54 50 C 76 48, 86 68, 108 62 C 130 56, 146 34, 170 36 C 190 38, 200 24, 216 14 L 216 86 L 4 86 Z"
                                fill="url(#hero-growth-fill)"
                              />
                              <path
                                d="M 4 78 C 26 78, 32 52, 54 50 C 76 48, 86 68, 108 62 C 130 56, 146 34, 170 36 C 190 38, 200 24, 216 14"
                                fill="none"
                                stroke="#2563EB"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                              />
                              <line
                                x1="168"
                                y1="36"
                                x2="168"
                                y2="86"
                                stroke="#93C5FD"
                                strokeDasharray="2.5 2.5"
                                strokeWidth="1"
                              />
                              <circle
                                cx="168"
                                cy="36"
                                r="4.5"
                                fill="#3B82F6"
                                stroke="#FFFFFF"
                                strokeWidth="2"
                              />
                            </svg>
                            <div className="mt-0.5 flex justify-between px-0.5 font-mono text-[8px] text-zinc-400">
                              <span>Ene</span>
                              <span>Feb</span>
                              <span>Mar</span>
                              <span>Abr</span>
                              <span>May</span>
                              <span>Jun</span>
                            </div>
                          </div>
                        </div>

                        {/* Dark Obsidian 3D Orb Card */}
                        <div className="relative col-span-5 flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0B1020] p-3 text-white">
                          <img
                            src="/landing/hero-blue-orb.jpg"
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-5 -right-5 h-26 w-26 object-cover opacity-95 mix-blend-lighten"
                          />
                          <div className="relative z-10 mt-9 pr-3">
                            <p className="text-[10.5px] leading-snug font-medium text-white/95">
                              Cierres más rápidos y claros.
                            </p>
                          </div>
                          <div className="relative z-10 mt-2.5">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#0B1020]">
                              →
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* FLOATING OVERLAPPING ASSISTANT CARD (Bottom-Left of Dashboard, borderless glass) */}
              <div
                data-gsap="hero-assistant-card"
                className="relative z-30 mt-4 max-w-[218px] sm:absolute sm:bottom-10 sm:left-0 sm:mt-0"
              >
                <div className="rounded-[20px] bg-white/90 p-4 shadow-[0_22px_55px_rgba(32,62,130,0.15),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl sm:-rotate-[2deg] landing-dark:bg-[#161D31]/85 landing-dark:shadow-[0_24px_65px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.10)]">
                  <div className="flex items-start justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-lg font-medium text-white shadow-[0_10px_20px_rgba(37,99,235,0.38)]">
                      +
                    </span>
                  </div>
                  <p className="mt-3 font-display text-[14px] font-semibold tracking-tight text-[#111318] landing-dark:text-white">
                    Asistente CRM
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 landing-dark:text-zinc-400">
                    Convierte leads en oportunidades cerradas sin fricción.
                  </p>
                  <div className="mt-2 flex justify-end text-xs text-zinc-400">→</div>
                </div>
              </div>

              {/* OVERLAPPING TILTED MOBILE PHONE MOCKUP (Right Side, borderless glass) */}
              <div
                data-gsap="hero-phone"
                className="relative z-30 mx-auto mt-5 w-[192px] sm:absolute sm:right-4 sm:bottom-4 sm:mt-0 lg:right-6"
              >
                <div className="rounded-[30px] bg-[#FAFBFD]/92 p-3.5 shadow-[0_32px_75px_rgba(25,45,95,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-transform duration-500 ease-out hover:rotate-[3deg] sm:rotate-[6deg] landing-dark:bg-[#13192B]/88 landing-dark:shadow-[0_30px_85px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.10)]">
                  {/* Phone Top Bar */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <MiniBrandMark className="h-3.5 w-3.5" />
                      <span className="font-display text-[10px] font-bold text-[#111318] landing-dark:text-white">
                        crmVentas
                      </span>
                    </div>
                    <span className="flex flex-col gap-0.5">
                      <span className="h-[1.5px] w-3 rounded-full bg-zinc-400" />
                      <span className="h-[1.5px] w-3 rounded-full bg-zinc-400" />
                    </span>
                  </div>

                  {/* Phone Headline */}
                  <div className="mt-3.5">
                    <p className="font-display text-[15px] leading-[1.12] font-semibold tracking-tight text-[#111318] landing-dark:text-white">
                      Vende
                      <br />
                      Sin Límites
                    </p>
                    <p className="mt-1 text-[9px] text-zinc-400">CRM modular. Impacto real.</p>
                  </div>

                  {/* Translucent 3D Ribbon Preview inside Phone */}
                  <div className="mt-2.5 overflow-hidden rounded-2xl bg-[#EEF3FC] p-1 landing-dark:bg-[#151D30]">
                    <img
                      src="/landing/hero-glass-ribbon.jpg"
                      alt=""
                      aria-hidden="true"
                      className="h-[72px] w-full scale-110 object-cover mix-blend-multiply landing-dark:opacity-75 landing-dark:invert landing-dark:hue-rotate-180 landing-dark:mix-blend-screen"
                    />
                  </div>

                  {/* Phone Feature Rows */}
                  <ul className="mt-2.5 space-y-1.5 text-[10px] font-medium text-zinc-700 landing-dark:text-zinc-200">
                    {[
                      { label: 'Clientes', dot: 'bg-[#3B82F6]' },
                      { label: 'Ventas', dot: 'bg-[#6366F1]' },
                      { label: 'Escala', dot: 'bg-[#0EA5E9]' },
                    ].map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center gap-2 rounded-lg bg-white px-2 py-1 shadow-[0_1px_3px_rgba(17,19,24,0.04)] landing-dark:bg-white/[0.05]"
                      >
                        <span className={`h-2 w-2 rounded-xs ${item.dot}`} />
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Phone Bottom CTA */}
                  <Link
                    to={primaryCtaPath}
                    className="mt-3 flex h-7 w-full items-center justify-center gap-1 rounded-full bg-[#111318] text-[10px] font-medium text-white transition-colors hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F]"
                  >
                    Empezar <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              {/* Handwritten Annotation: Bottom-Right (cleanly positioned outside phone) */}
              <div
                aria-hidden="true"
                data-gsap="hero-float-note"
                className="pointer-events-none absolute -right-14 -bottom-4 z-20 hidden select-none xl:block"
              >
                <svg viewBox="0 0 42 44" fill="none" className="mb-0.5 ml-1 h-8 w-8 text-slate-400/75">
                  <path
                    d="M30 38C30 22 23 12 10 8"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M15 15L9 7.5L18 6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="font-hand text-center text-[18px] leading-[1.02] text-slate-400/90 landing-dark:text-slate-400/75">
                  Equipo
                  <br />×<br />
                  Datos
                  <br />×<br />
                  Más cierres
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM FULL-WIDTH FLOATING QUICK-START BAR (Borderless Glacial Glass) */}
        <form
          onSubmit={handleQuickStart}
          data-gsap="hero-bar"
          className="relative z-30 mt-10 flex flex-col gap-4 rounded-[26px] bg-white/88 p-4 shadow-[0_24px_70px_rgba(32,62,130,0.09),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl sm:p-5 lg:mt-14 lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:px-6 lg:py-4 landing-dark:bg-white/[0.045] landing-dark:shadow-[0_24px_75px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.09)]"
        >
          {/* Left intro */}
          <div className="flex items-center gap-3.5 lg:pr-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3B82F6] landing-dark:bg-blue-500/15 landing-dark:text-blue-400">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-5 w-5">
                <path d="M10 2.5L11.7 7.1L16.5 8.5L11.7 9.9L10 14.5L8.3 9.9L3.5 8.5L8.3 7.1L10 2.5Z" />
                <circle cx="15.5" cy="14.5" r="1.5" />
              </svg>
            </span>
            <div>
              <p className="font-display text-[15px] font-semibold tracking-tight text-[#111318] landing-dark:text-white">
                Construyamos juntos
              </p>
              <p className="text-xs text-zinc-500 landing-dark:text-zinc-400">
                Configura tu flujo comercial y empieza en minutos.
              </p>
            </div>
          </div>

          {/* 3 Interactive Dropdown Fields */}
          <div className="grid flex-1 grid-cols-1 gap-3 border-y border-zinc-100 py-3 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-zinc-200/80 lg:border-y-0 lg:border-l lg:border-zinc-200/80 lg:py-0 landing-dark:border-white/10 landing-dark:sm:divide-white/10">
            <label className="block px-1 sm:px-5">
              <span className="block text-[11px] font-semibold text-[#111318] landing-dark:text-zinc-200">
                Objetivo
              </span>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                aria-label="Seleccionar objetivo"
                className="mt-0.5 w-full cursor-pointer bg-transparent pr-2 text-xs text-zinc-500 focus:text-[#111318] focus:outline-none landing-dark:text-zinc-400 landing-dark:focus:text-white"
              >
                <option
                  value=""
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Selecciona un módulo
                </option>
                <option
                  value="customers"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Gestión de clientes
                </option>
                <option
                  value="sales"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Pipeline de ventas
                </option>
                <option
                  value="tasks"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Tareas y seguimiento
                </option>
                <option
                  value="rbac"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Portales y roles RBAC
                </option>
              </select>
            </label>

            <label className="block px-1 sm:px-5">
              <span className="block text-[11px] font-semibold text-[#111318] landing-dark:text-zinc-200">
                Equipo
              </span>
              <select
                value={selectedTeamSize}
                onChange={(e) => setSelectedTeamSize(e.target.value)}
                aria-label="Seleccionar tamaño de equipo"
                className="mt-0.5 w-full cursor-pointer bg-transparent pr-2 text-xs text-zinc-500 focus:text-[#111318] focus:outline-none landing-dark:text-zinc-400 landing-dark:focus:text-white"
              >
                <option
                  value=""
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Selecciona rango
                </option>
                <option
                  value="1-10"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  1 – 10 usuarios
                </option>
                <option
                  value="11-50"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  11 – 50 usuarios
                </option>
                <option
                  value="50+"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  50+ usuarios
                </option>
              </select>
            </label>

            <label className="block px-1 sm:px-5">
              <span className="block text-[11px] font-semibold text-[#111318] landing-dark:text-zinc-200">
                Plazo
              </span>
              <select
                value={selectedTimeline}
                onChange={(e) => setSelectedTimeline(e.target.value)}
                aria-label="Seleccionar plazo de implementación"
                className="mt-0.5 w-full cursor-pointer bg-transparent pr-2 text-xs text-zinc-500 focus:text-[#111318] focus:outline-none landing-dark:text-zinc-400 landing-dark:focus:text-white"
              >
                <option
                  value=""
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Selecciona plazo
                </option>
                <option
                  value="week"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Esta semana
                </option>
                <option
                  value="month"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Este mes
                </option>
                <option
                  value="quarter"
                  className="bg-white text-zinc-800 landing-dark:bg-[#111522] landing-dark:text-zinc-200"
                >
                  Este trimestre
                </option>
              </select>
            </label>
          </div>

          {/* Right Submit CTA */}
          <div className="lg:pl-5">
            <button
              type="submit"
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-[#111318] px-7 text-[13px] font-medium text-white shadow-[0_10px_25px_rgba(17,19,24,0.18)] transition-all duration-200 hover:scale-[1.02] hover:bg-zinc-800 lg:w-auto landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-zinc-200"
            >
              {isAuthenticated ? 'Abrir CRM' : 'Empezar ahora'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
