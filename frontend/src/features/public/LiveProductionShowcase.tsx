import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActivityIcon,
  ArrowRightIcon,
  BarChartIcon,
  BellIcon,
  BuildingIcon,
  CheckCircleIcon,
  TrendingUpIcon,
} from '../../components/ui/Icons';

interface DemoScenario {
  id: string;
  dockLabel: string;
  mobilePrompt: string;
  mobileStatus: string;
  steps: Array<{ label: string; done: boolean }>;
  leftWindowTitle: string;
  leftWindowBadge: string;
  deals: Array<{ name: string; meta: string; amount: string; status: 'won' | 'active' }>;
  rightWindowTitle: string;
  rightWindowBadge: string;
  events: Array<{ title: string; detail: string; highlight?: boolean }>;
  bottomStatus: string;
  metricA: { label: string; value: string };
  metricB: { label: string; value: string };
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'deal-won',
    dockLabel: 'Ventas',
    mobilePrompt: 'Cierra la oportunidad con Grupo Aurum Fintech y notifica a Dirección.',
    mobileStatus: 'Sincronizando venta',
    steps: [
      { label: 'Cliente verificado: Grupo Aurum Fintech S.A.', done: true },
      { label: 'Etapa actualizada a Ganada ($54,000 USD)', done: true },
      { label: 'Actualizando reportes y auditoría...', done: false },
    ],
    leftWindowTitle: 'Pipeline · Producción',
    leftWindowBadge: 'En vivo',
    deals: [
      {
        name: 'Grupo Aurum Fintech',
        meta: 'Marcos Ramírez · Ganada',
        amount: '$54,000',
        status: 'won',
      },
      {
        name: 'Meridiano Cloud S.A.S.',
        meta: 'Marcos Ramírez · Ganada',
        amount: '$68,500',
        status: 'won',
      },
      { name: 'Solstice Logística', meta: 'Propuesta · 60%', amount: '$42,000', status: 'active' },
      {
        name: 'Vértice Salud Digital',
        meta: 'Calificada · 35%',
        amount: '$26,800',
        status: 'active',
      },
    ],
    rightWindowTitle: 'Auditoría & Alertas',
    rightWindowBadge: 'Sincronizado',
    events: [
      {
        title: 'OPPORTUNITY_UPDATED · Aurum Fintech',
        detail: 'Etapa: NEGOTIATION → WON ($54,000)',
        highlight: true,
      },
      { title: 'Notificación enviada a Admin Sistema', detail: 'Meta mensual alcanzada al 92%' },
      { title: 'Conversión global recalculada', detail: 'Tasa de cierre actual: 66.7% (+8.4%)' },
    ],
    bottomStatus: 'Sincronizando cierre comercial',
    metricA: { label: 'Pipeline', value: '84%' },
    metricB: { label: 'Meta Q1', value: '92%' },
  },
  {
    id: 'customer-assign',
    dockLabel: 'Clientes',
    mobilePrompt: 'Asigna Nova Energía Renovable a Marcos Ramírez como responsable principal.',
    mobileStatus: 'Asignando cartera',
    steps: [
      { label: 'Ficha creada: Nova Energía Renovable S.A.', done: true },
      { label: 'Ejecutivo asignado: EMP-002 (Marcos Ramírez)', done: true },
      { label: 'Enviando alerta privada al ejecutivo...', done: false },
    ],
    leftWindowTitle: 'Cartera · Clientes',
    leftWindowBadge: 'Aislada',
    deals: [
      {
        name: 'Nova Energía Renovable',
        meta: 'Lead · Asignado a EMP-002',
        amount: 'Activo',
        status: 'won',
      },
      {
        name: 'Atlas Manufactura Ind.',
        meta: 'Cliente activo · EMP-002',
        amount: 'Activo',
        status: 'won',
      },
      {
        name: 'Andes Tech S.A.S.',
        meta: 'Cliente activo · EMP-001',
        amount: 'Activo',
        status: 'active',
      },
      { name: 'Pacífico Retail', meta: 'Prospecto · Pendiente', amount: 'Nuevo', status: 'active' },
    ],
    rightWindowTitle: 'Política de Acceso',
    rightWindowBadge: 'Protegido',
    events: [
      {
        title: 'CUSTOMER_ASSIGNED · Nova Energía',
        detail: 'Acceso concedido exclusivamente a EMP-002',
        highlight: true,
      },
      {
        title: 'Notificación creada en bandeja móvil',
        detail: 'Nueva cuenta asignada: Nova Energía',
      },
      { title: 'Aislamiento por cuenta verificado', detail: 'Otros ejecutivos no tienen acceso' },
    ],
    bottomStatus: 'Actualizando cartera asignada',
    metricA: { label: 'Cuentas', value: '22' },
    metricB: { label: 'Cobertura', value: '96%' },
  },
  {
    id: 'client-portal',
    dockLabel: 'Portal',
    mobilePrompt: 'Comparte el acta de reunión con Andes Tech ocultando la nota interna.',
    mobileStatus: 'Publicando avance',
    steps: [
      { label: 'Reunión registrada: Avance de implementación', done: true },
      { label: 'Visibilidad activada para Portal Cliente', done: true },
      { label: 'Nota interna de margen bloqueada al cliente...', done: false },
    ],
    leftWindowTitle: 'Actividades · Andes Tech',
    leftWindowBadge: 'Filtrado',
    deals: [
      {
        name: 'Reunión inicial onboarding',
        meta: 'Visible en Portal Cliente',
        amount: 'Pública',
        status: 'won',
      },
      {
        name: 'Propuesta comercial 2026',
        meta: 'Visible en Portal Cliente',
        amount: 'Pública',
        status: 'won',
      },
      {
        name: 'Seguimiento mensual',
        meta: 'Visible en Portal Cliente',
        amount: 'Pública',
        status: 'active',
      },
      {
        name: 'Nota interna de descuento',
        meta: 'Solo equipo comercial',
        amount: 'Privada',
        status: 'active',
      },
    ],
    rightWindowTitle: 'Portal de Cliente',
    rightWindowBadge: 'En línea',
    events: [
      {
        title: 'ACTIVITY_CREATED · Visible al cliente',
        detail: 'Carlos Cliente ya puede ver el avance en /client',
        highlight: true,
      },
      {
        title: 'Nota interna filtrada en servidor',
        detail: 'Nunca se expone fuera del equipo interno',
      },
      { title: 'Ejecutivo asignado visible', detail: 'Sofía Comercial · Contacto directo activo' },
    ],
    bottomStatus: 'Publicando en Portal de Cliente',
    metricA: { label: 'Adopción', value: '94%' },
    metricB: { label: 'Satisfacción', value: '98%' },
  },
];

export interface LiveProductionShowcaseProps {
  isAuthenticated: boolean;
  dashboardPath: string;
}

export function LiveProductionShowcase({
  isAuthenticated,
  dashboardPath,
}: LiveProductionShowcaseProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = DEMO_SCENARIOS[scenarioIdx] ?? DEMO_SCENARIOS[0];

  const handleNextScenario = (): void => {
    setScenarioIdx((prev) => (prev + 1) % DEMO_SCENARIOS.length);
  };

  return (
    <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#08080a]">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        {/* Top Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
              // CRM en Producción · Demo Interactiva
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Controla tu operación comercial{' '}
              <span className="text-zinc-400">desde móvil y escritorio</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Cifrado en tránsito y sincronizado al instante. Alterna entre escenarios reales para
              ver cómo un cambio en terreno actualiza todo el CRM en producción.
            </p>
          </div>

          <Link
            to={isAuthenticated ? dashboardPath : '/login'}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 font-mono text-xs font-medium tracking-[0.12em] text-zinc-950 uppercase transition-all hover:scale-[1.02] hover:bg-zinc-200"
          >
            {isAuthenticated ? 'Abrir mi CRM' : 'Probar en vivo'}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {/* Dual-Device Interactive Stage: iPhone + Dashed Connector + Desktop Workspace */}
        <div className="relative mt-14 grid items-center gap-10 lg:grid-cols-12 lg:gap-4">
          {/* LEFT: iPhone Mockup */}
          <div className="flex justify-center lg:col-span-4">
            <div className="relative w-[290px] rounded-[46px] border-[3px] border-zinc-700/80 bg-[#0d0c11] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(168,85,247,0.12)] sm:w-[305px]">
              {/* Screen */}
              <div className="relative flex min-h-[545px] flex-col justify-between overflow-hidden rounded-[36px] bg-gradient-to-b from-[#2a1530] via-[#121018] to-[#26142c] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(217,178,201,0.18),transparent_60%)]"
                />

                {/* Top iOS Status Bar + Dynamic Island */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between px-2 pt-0.5 text-[11px] font-semibold text-white">
                    <span className="tabular-nums">14:26</span>
                    <span className="h-5 w-24 rounded-full bg-black" aria-hidden="true" />
                    <span className="flex items-center gap-1 text-[10px] text-zinc-200">
                      <span>5G</span>
                      <span className="inline-block h-2.5 w-4 rounded-xs border border-white/60 bg-white/85" />
                    </span>
                  </div>

                  {/* App Pill Header */}
                  <div className="mt-5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] font-medium text-zinc-100 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      CRM Ventas · Live
                    </span>
                    <button
                      type="button"
                      onClick={handleNextScenario}
                      title="Cambiar escenario de ejemplo"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-xs text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
                    >
                      ↻
                    </button>
                  </div>

                  {/* User Prompt Bubble */}
                  <div className="mt-4 ml-6 rounded-2xl rounded-tr-sm border border-white/10 bg-black/55 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-100 backdrop-blur-md">
                    {scenario.mobilePrompt}
                  </div>

                  {/* Live Status Title */}
                  <div className="mt-5 flex items-center gap-2 px-1">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-[10px] font-bold text-zinc-950">
                      C
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {scenario.mobileStatus}
                    </span>
                  </div>

                  {/* Live Checklist Card */}
                  <div className="mt-3 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.10] bg-black/55 p-3 backdrop-blur-md">
                    {scenario.steps.map((step) => (
                      <div
                        key={step.label}
                        className="flex items-center justify-between gap-2.5 py-2.5 first:pt-1 last:pb-1"
                      >
                        <span
                          className={`text-[11px] leading-snug ${
                            step.done ? 'text-zinc-300' : 'font-medium text-white'
                          }`}
                        >
                          {step.label}
                        </span>
                        {step.done ? (
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-white/25 border-t-amber-300"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Control */}
                <div className="relative z-10 flex flex-col items-center pb-2">
                  <button
                    type="button"
                    onClick={handleNextScenario}
                    className="group flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-white hover:text-zinc-950"
                    aria-label="Probar siguiente escenario"
                  >
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                  <span className="mt-2 font-mono text-[10px] tracking-wider text-zinc-300 uppercase">
                    Siguiente ejemplo ({scenarioIdx + 1}/{DEMO_SCENARIOS.length})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* CENTER: Dashed Connector Curve (desktop) */}
          <div className="hidden lg:col-span-1 lg:flex lg:items-center lg:justify-center">
            <svg viewBox="0 0 110 240" fill="none" aria-hidden="true" className="h-56 w-full">
              <path
                d="M 2 215 C 48 205, 42 75, 108 65"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              <circle cx="106" cy="65" r="3.5" fill="#fde68a" />
            </svg>
          </div>

          {/* RIGHT: macOS-style Desktop CRM Window over Classical Monochrome Artwork */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101013] shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
              {/* Classical monochrome engraving-style wallpaper backdrop */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <img
                  src="/hero/scholar-laptop.jpg"
                  alt=""
                  className="h-full w-full object-cover opacity-25 grayscale contrast-125"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#09090c]/90 via-[#0b0b0f]/70 to-[#09090c]/85" />
              </div>

              {/* Desktop Top Window Chrome */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-black/55 px-4 py-3 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs">
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                      CRM
                    </span>
                    <span className="font-medium text-zinc-100">crm-ventas</span>
                    <span className="text-zinc-600">›</span>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                      producción
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] text-zinc-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Móvil conectado
                  </span>
                  <BellIcon className="h-4 w-4 text-zinc-400" />
                  <span className="h-6 w-6 rounded-full bg-gradient-to-tr from-amber-300 via-fuchsia-300 to-indigo-400" />
                </div>
              </div>

              {/* Desktop Inner Workspace: Slim Dock + 2 Floating CRM Windows */}
              <div className="relative z-10 flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                {/* Left Slim Vertical Dock (interactive scenario switcher) */}
                <div className="flex flex-row items-center gap-2 rounded-2xl border border-white/[0.10] bg-black/65 p-2 backdrop-blur-md sm:flex-col sm:py-3">
                  <span className="hidden font-mono text-[9px] tracking-wider text-zinc-500 uppercase sm:block">
                    Módulos
                  </span>
                  {DEMO_SCENARIOS.map((item, idx) => {
                    const active = idx === scenarioIdx;
                    const Icon =
                      idx === 0 ? TrendingUpIcon : idx === 1 ? BuildingIcon : ActivityIcon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScenarioIdx(idx)}
                        aria-label={`Ver escenario ${item.dockLabel}`}
                        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-all ${
                          active
                            ? 'border-amber-300/50 bg-amber-400/15 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                            : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                  <div className="hidden h-px w-6 bg-white/10 sm:my-1 sm:block" />
                  <Link
                    to={isAuthenticated ? dashboardPath : '/login'}
                    aria-label="Ir a reportes"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                  >
                    <BarChartIcon className="h-4 w-4" />
                  </Link>
                </div>

                {/* Two Floating Dark-Glass Windows Side by Side */}
                <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Floating Window 1: Pipeline / Records */}
                  <div className="flex flex-col rounded-xl border border-white/[0.12] bg-[#0b0b0e]/92 shadow-2xl backdrop-blur-md">
                    <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-2.5">
                      <span className="text-xs font-semibold text-zinc-100">
                        {scenario.leftWindowTitle}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {scenario.leftWindowBadge}
                      </span>
                    </div>
                    <div className="divide-y divide-white/[0.05] p-3">
                      {scenario.deals.map((deal) => (
                        <div
                          key={deal.name}
                          className="flex items-center justify-between gap-2 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-zinc-100">{deal.name}</p>
                            <p className="truncate text-[10px] text-zinc-500">{deal.meta}</p>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                              deal.status === 'won' ? 'text-emerald-400' : 'text-amber-200'
                            }`}
                          >
                            {deal.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Floating Window 2: Live Activity & Audit Stream */}
                  <div className="flex flex-col justify-between rounded-xl border border-white/[0.12] bg-[#0b0b0e]/92 shadow-2xl backdrop-blur-md">
                    <div>
                      <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-2.5">
                        <span className="text-xs font-semibold text-zinc-100">
                          {scenario.rightWindowTitle}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                          {scenario.rightWindowBadge}
                        </span>
                      </div>
                      <div className="space-y-3 p-3.5">
                        {scenario.events.map((ev) => (
                          <div key={ev.title} className="space-y-0.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-100">
                              <span
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                  ev.highlight ? 'bg-emerald-400' : 'bg-zinc-500'
                                }`}
                              />
                              <span className="truncate">{ev.title}</span>
                            </p>
                            <p className="pl-3 text-[10px] text-zinc-400">{ev.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/[0.07] bg-white/[0.02] px-3.5 py-2 font-mono text-[10px] text-zinc-400">
                      <span className="text-amber-200">● Sincronización activa</span>
                      <span>100% cifrado</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop Floating Bottom Status Pill Bar (matching reference image) */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-black/65 px-5 py-3 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-xs font-bold text-white">
                    C
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-medium text-white">{scenario.bottomStatus}</p>
                    <p className="text-[10px] text-zinc-400">Desde móvil y escritorio, ahora</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 font-mono text-[10px] text-zinc-400">
                  <span>
                    {scenario.metricA.label}{' '}
                    <strong className="text-white">{scenario.metricA.value}</strong>
                  </span>
                  <span>
                    {scenario.metricB.label}{' '}
                    <strong className="text-emerald-400">{scenario.metricB.value}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
