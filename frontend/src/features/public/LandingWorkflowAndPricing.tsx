import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

export interface LandingWorkflowAndPricingProps {
  isAuthenticated: boolean;
  dashboardPath: string;
}

interface WorkflowTab {
  id: string;
  label: string;
  title: string;
  description: string;
  nodes: {
    trigger: string;
    step1: string;
    condition: string;
    yesBranch: string;
    yesFollowUp: string;
    noBranch: string;
  };
}

const WORKFLOW_TABS: WorkflowTab[] = [
  {
    id: 'qualify',
    label: 'Captar y calificar',
    title: 'Convierte prospectos en oportunidades reales',
    description:
      'Registra cada nuevo lead con datos completos, asigna ejecutivos automáticamente y prioriza cuentas de alto potencial desde el primer contacto.',
    nodes: {
      trigger: 'Nuevo prospecto registrado',
      step1: 'Asignar a ejecutivo disponible',
      condition: '¿Presupuesto validado?',
      yesBranch: 'Crear oportunidad comercial',
      yesFollowUp: 'Agendar demo inicial',
      noBranch: 'Programar seguimiento en 7 días',
    },
  },
  {
    id: 'nurture',
    label: 'Gestionar y nutrir',
    title: 'Enfócate en los leads listos para convertir',
    description:
      'Centraliza llamadas, reuniones, notas privadas y actividades compartidas para que cada seguimiento llegue a la persona correcta en el momento exacto.',
    nodes: {
      trigger: 'Actividad comercial registrada',
      step1: 'Actualizar perfil de cliente',
      condition: '¿Cliente responde propuesta?',
      yesBranch: 'Llamar a cuenta clave',
      yesFollowUp: 'Publicar avance en Portal Cliente',
      noBranch: 'Crear tarea de recordatorio',
    },
  },
  {
    id: 'close',
    label: 'Negociar y cerrar',
    title: 'Acelera cada cierre con visibilidad total',
    description:
      'Supervisa etapas de negociación, montos proyectados y fechas estimadas de cierre con notificaciones automáticas y trazabilidad en auditoría.',
    nodes: {
      trigger: 'Oportunidad en Negociación',
      step1: 'Revisar condiciones comerciales',
      condition: '¿Aprobación recibida?',
      yesBranch: 'Marcar etapa como Ganada',
      yesFollowUp: 'Notificar a Dirección',
      noBranch: 'Ajustar propuesta económica',
    },
  },
  {
    id: 'retain',
    label: 'Retener y expandir',
    title: 'Brinda transparencia con el Portal de Cliente',
    description:
      'Ofrece a cada cliente un espacio privado con acceso exclusivo a su perfil, ejecutivo asignado y actividades compartidas bajo protección anti-IDOR.',
    nodes: {
      trigger: 'Cuenta activada en Portal',
      step1: 'Habilitar acceso autoservicio',
      condition: '¿Nueva solicitud o renovación?',
      yesBranch: 'Abrir oportunidad de expansión',
      yesFollowUp: 'Asignar revisión trimestral',
      noBranch: 'Mantener seguimiento periódico',
    },
  },
];

const TESTIMONIAL_CARDS = [
  {
    type: 'quote' as const,
    bg: 'bg-[#1C1E26] text-white',
    quote:
      'Ahora tenemos menos trabajo manual y datos mucho más confiables. Eso nos permite cerrar ventas con total claridad.',
    author: 'Laura Méndez, Directora Comercial',
    brand: 'AURUM',
  },
  {
    type: 'metric' as const,
    bg: 'bg-[#00B2FF] text-[#111318]',
    tag: 'Servicios profesionales',
    metric: '60%',
    subtitle: 'mejora en seguimiento de oportunidades',
    brand: 'MERIDIANO',
  },
  {
    type: 'metric' as const,
    bg: 'bg-[#FFD100] text-[#111318]',
    tag: 'Operación B2B',
    metric: '3x',
    subtitle: 'velocidad en asignación de cartera',
    brand: 'ANDES TECH',
  },
  {
    type: 'metric' as const,
    bg: 'bg-[#00D2C8] text-[#111318]',
    tag: 'Control empresarial',
    metric: '100%',
    subtitle: 'trazabilidad en auditoría y RBAC',
    brand: 'SOLSTICE',
  },
];

const PRICING_TIERS = [
  {
    name: 'Básico',
    description: 'Gestiona los clientes, contactos y oportunidades esenciales de tu equipo.',
    monthly: 18,
    yearly: 12,
    cta: 'Empezar gratis',
    popular: false,
    features: [
      '1 espacio de trabajo comercial',
      'Panel de pipeline y clientes',
      'Hasta 1,000 contactos activos',
      'Tareas y actividades básicas',
    ],
  },
  {
    name: 'Estándar',
    description: 'Automatiza procesos comerciales y organiza equipos de ventas.',
    monthly: 25,
    yearly: 17,
    cta: 'Empezar gratis',
    popular: false,
    features: [
      'Portales para Administrador y Empleado',
      'Asignación aislada de cartera',
      'Hasta 10,000 contactos activos',
      'Reportes de conversión en tiempo real',
    ],
  },
  {
    name: 'Pro',
    description: 'Para equipos en crecimiento que escalan con portales y auditoría.',
    monthly: 41,
    yearly: 28,
    cta: 'Empezar gratis',
    popular: true,
    features: [
      'Los 3 portales: Admin, Empleado y Cliente',
      'Matriz granular de roles y permisos (RBAC)',
      'Auditoría inmutable de operaciones',
      'Notificaciones en tiempo real y KPIs',
    ],
  },
  {
    name: 'Enterprise',
    description: 'Arquitectura a medida para organizaciones con cumplimiento avanzado.',
    monthly: null,
    yearly: null,
    cta: 'Contactar ventas',
    popular: false,
    features: [
      'Onboarding y migración asistida',
      'Soporte prioritario dedicado 24/7',
      'Contactos y oportunidades ilimitadas',
      'Controles de seguridad personalizados',
    ],
  },
];

const FAQ_ITEMS = [
  {
    question: '¿Qué es CRM Ventas?',
    answer:
      'CRM Ventas es una plataforma integral de gestión comercial que centraliza clientes, oportunidades de venta, tareas, actividades, notificaciones, reportes ejecutivos y auditoría en un solo lugar.',
  },
  {
    question: '¿Cómo funcionan los portales por rol?',
    answer:
      'El sistema incluye tres experiencias dedicadas: Administrador (control global, usuarios, roles y auditoría), Empleado (cartera de clientes asignados, pipeline y tareas) y Cliente (portal privado autoservicio con sus actividades visibles).',
  },
  {
    question: '¿Qué garantías de seguridad incluye la plataforma?',
    answer:
      'Cada solicitud valida sesión, permisos granulares RBAC y propiedad del recurso en el servidor (protección anti-IDOR), además de registrar las acciones críticas en un historial de auditoría inmutable.',
  },
  {
    question: '¿Puedo registrarme directamente como cliente?',
    answer:
      'Sí. Desde el botón Empezar ahora o Registrarse puedes crear tu cuenta de cliente en segundos y acceder directamente a tu portal privado.',
  },
  {
    question: '¿Es adecuado para equipos pequeños y empresas grandes?',
    answer:
      'Totalmente. La estructura modular y la matriz de permisos permiten empezar con un equipo comercial ágil y escalar hacia múltiples ejecutivos, roles personalizados y reportes consolidados.',
  },
];

export function LandingWorkflowAndPricing({
  isAuthenticated,
  dashboardPath,
}: LandingWorkflowAndPricingProps) {
  const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
  const [billing, setBilling] = useState<'yearly' | 'monthly'>('yearly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [carouselOffset, setCarouselOffset] = useState(0);

  const workflowSectionRef = useRef<HTMLElement | null>(null);
  const workflowTrackRef = useRef<HTMLDivElement | null>(null);
  const workflowPillRef = useRef<HTMLDivElement | null>(null);
  const workflowTriggerRef = useRef<ScrollTrigger | null>(null);

  const ctaDestination = isAuthenticated ? dashboardPath : '/register';

  useLayoutEffect(() => {
    const section = workflowSectionRef.current;
    const track = workflowTrackRef.current;
    const pill = workflowPillRef.current;
    if (!section || !track || !pill) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 84px',
            end: '+=1900',
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              const nextIndex = p < 0.22 ? 0 : p < 0.56 ? 1 : p < 0.87 ? 2 : 3;
              setActiveTabIndex((prev) => (prev === nextIndex ? prev : nextIndex));
            },
          },
        });

        workflowTriggerRef.current = tl.scrollTrigger ?? null;

        // Smooth stepped timeline with natural dwell plateaus at each of the 4 stages
        tl.set(track, { xPercent: 0 }, 0)
          .set(pill, { xPercent: 0 }, 0)
          // Option 1 -> Option 2
          .to(track, { xPercent: -25, ease: 'power2.inOut', duration: 0.22 }, 0.1)
          .to(pill, { xPercent: 100, ease: 'power2.inOut', duration: 0.22 }, 0.1)
          // Option 2 -> Option 3
          .to(track, { xPercent: -50, ease: 'power2.inOut', duration: 0.22 }, 0.44)
          .to(pill, { xPercent: 200, ease: 'power2.inOut', duration: 0.22 }, 0.44)
          // Option 3 -> Option 4
          .to(track, { xPercent: -75, ease: 'power2.inOut', duration: 0.22 }, 0.76)
          .to(pill, { xPercent: 300, ease: 'power2.inOut', duration: 0.22 }, 0.76)
          // Brief final dwell on Option 4
          .to({}, { duration: 0.04 }, 0.98);

        return () => {
          workflowTriggerRef.current = null;
        };
      });
    }, section);

    return () => {
      workflowTriggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const handleSelectWorkflowTab = (index: number): void => {
    setActiveTabIndex(index);
    const st = workflowTriggerRef.current;
    if (st) {
      const dwellProgress = [0.03, 0.38, 0.71, 0.99][index] ?? 0;
      const targetScrollY = st.start + (st.end - st.start) * dwellProgress;
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }
  };

  const handlePrevCarousel = (): void => {
    setCarouselOffset((prev) => (prev === 0 ? TESTIMONIAL_CARDS.length - 1 : prev - 1));
  };

  const handleNextCarousel = (): void => {
    setCarouselOffset((prev) => (prev + 1) % TESTIMONIAL_CARDS.length);
  };

  const orderedCards = [
    ...TESTIMONIAL_CARDS.slice(carouselOffset),
    ...TESTIMONIAL_CARDS.slice(0, carouselOffset),
  ];

  return (
    <>
      {/* 5. Interactive Scroll-Driven 4-Tab Lifecycle Workflow Showcase */}
      <section
        id="flujos"
        ref={workflowSectionRef}
        className="bg-white py-16 transition-colors duration-300 sm:py-20 lg:py-16 landing-dark:bg-[#090A0F]"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          {/* Desktop 4-Column Pill Tab Switcher with GSAP Sliding Highlight */}
          <div
            role="tablist"
            aria-label="Etapas del ciclo comercial"
            className="relative mx-auto grid grid-cols-2 gap-2 rounded-3xl bg-[#F0F2F5] p-2 lg:grid-cols-4 lg:gap-0 lg:rounded-full landing-dark:border landing-dark:border-white/10 landing-dark:bg-[#111521]"
          >
            {/* Sliding sky-blue active pill on desktop */}
            <div
              ref={workflowPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 left-2 hidden w-[calc(25%-4px)] rounded-full bg-[#8CD8FF] shadow-xs lg:block landing-dark:bg-[#00C2D1]"
            />

            {WORKFLOW_TABS.map((tab, idx) => {
              const active = idx === activeTabIndex;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectWorkflowTab(idx)}
                  className={`relative z-10 cursor-pointer rounded-full px-4 py-3 text-center font-card text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#8CD8FF] text-[#111318] lg:bg-transparent landing-dark:bg-[#00C2D1] landing-dark:text-[#071018] landing-dark:lg:bg-transparent'
                      : 'text-zinc-600 hover:text-[#111318] landing-dark:text-zinc-400 landing-dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Sliding Workflow Viewport */}
          <div className="mt-6 overflow-hidden rounded-[28px] border border-zinc-200/70 bg-[#EFF2F6] transition-colors duration-300 landing-dark:border-white/10 landing-dark:bg-[#111521]">
            <div
              ref={workflowTrackRef}
              className="flex w-[400%] transition-transform duration-500 ease-out lg:transition-none"
              style={{
                transform:
                  typeof window !== 'undefined' && window.innerWidth < 1024
                    ? `translateX(-${activeTabIndex * 25}%)`
                    : undefined,
              }}
            >
              {WORKFLOW_TABS.map((tab, idx) => (
                <div
                  key={tab.id}
                  className="grid w-1/4 shrink-0 items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:p-12"
                >
                  {/* Left Visual Flowchart Card — upgraded typography & UX */}
                  <div className="font-card rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_14px_40px_rgba(17,19,24,0.06)] sm:p-8 lg:col-span-6 landing-dark:border-white/10 landing-dark:bg-[#0B0E17] landing-dark:shadow-[0_18px_48px_rgba(0,0,0,0.5)]">
                    <div className="flex flex-col items-center">
                      {/* Trigger Node */}
                      <div className="relative flex w-full max-w-[320px] items-center gap-3.5 rounded-xl border border-zinc-200/90 bg-white px-4 py-3 shadow-xs landing-dark:border-white/12 landing-dark:bg-[#131826]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00D2D2] text-xs font-bold text-[#071018]">
                          ⚡
                        </span>
                        <div className="min-w-0">
                          <span className="block font-mono text-[9.5px] font-semibold tracking-[0.12em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                            Disparador
                          </span>
                          <span className="block truncate text-[13.5px] font-semibold tracking-[-0.015em] text-[#111318] landing-dark:text-white">
                            {tab.nodes.trigger}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-5 w-px bg-zinc-300 landing-dark:bg-white/15"
                        aria-hidden="true"
                      />

                      {/* Step 1 Node */}
                      <div className="flex w-full max-w-[320px] items-center gap-3.5 rounded-xl border border-zinc-200/90 bg-white px-4 py-3 shadow-xs landing-dark:border-white/12 landing-dark:bg-[#131826]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700 landing-dark:bg-sky-500/20 landing-dark:text-sky-300">
                          ✓
                        </span>
                        <div className="min-w-0">
                          <span className="block font-mono text-[9.5px] font-semibold tracking-[0.12em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                            Acción automática
                          </span>
                          <span className="block truncate text-[13px] font-medium tracking-[-0.01em] text-zinc-700 landing-dark:text-zinc-200">
                            {tab.nodes.step1}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-5 w-px bg-zinc-300 landing-dark:bg-white/15"
                        aria-hidden="true"
                      />

                      {/* Decision Node */}
                      <div className="flex w-full max-w-[320px] items-center gap-3.5 rounded-xl border border-sky-200 bg-[#F2F9FF] px-4 py-3 shadow-xs landing-dark:border-sky-400/30 landing-dark:bg-[#0E2036]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0066FF] text-xs font-bold text-white">
                          ◆
                        </span>
                        <div className="min-w-0">
                          <span className="block font-mono text-[9.5px] font-semibold tracking-[0.12em] text-sky-600 uppercase landing-dark:text-sky-300">
                            Condición
                          </span>
                          <span className="block truncate text-[13.5px] font-semibold tracking-[-0.015em] text-[#111318] landing-dark:text-white">
                            {tab.nodes.condition}
                          </span>
                        </div>
                      </div>

                      {/* Branch Split */}
                      <div className="mt-4 grid w-full grid-cols-2 gap-3.5">
                        <div className="flex flex-col items-center">
                          <span className="mb-2 rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-800 uppercase landing-dark:bg-emerald-500/20 landing-dark:text-emerald-300">
                            Sí
                          </span>
                          <div className="w-full rounded-xl border border-[#8CD8FF] bg-[#EBF8FF] px-3 py-2.5 text-center text-[12.5px] leading-snug font-semibold tracking-[-0.01em] text-[#111318] landing-dark:border-cyan-400/35 landing-dark:bg-[#0D2538] landing-dark:text-cyan-100">
                            {tab.nodes.yesBranch}
                          </div>
                          <div
                            className="h-4 w-px bg-zinc-300 landing-dark:bg-white/15"
                            aria-hidden="true"
                          />
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center text-[12px] leading-snug font-medium text-zinc-700 landing-dark:border-white/12 landing-dark:bg-[#131826] landing-dark:text-zinc-200">
                            {tab.nodes.yesFollowUp}
                          </div>
                        </div>

                        <div className="flex flex-col items-center">
                          <span className="mb-2 rounded-full bg-zinc-200/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-600 uppercase landing-dark:bg-white/10 landing-dark:text-zinc-300">
                            No
                          </span>
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center text-[12px] leading-snug font-medium text-zinc-700 landing-dark:border-white/12 landing-dark:bg-[#131826] landing-dark:text-zinc-300">
                            {tab.nodes.noBranch}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Editorial Description — refined typographic hierarchy */}
                  <div className="font-card space-y-5 lg:col-span-6 lg:pl-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-zinc-600 uppercase shadow-2xs landing-dark:border-white/12 landing-dark:bg-white/[0.06] landing-dark:text-zinc-300">
                      <span className="text-[#0073EA] landing-dark:text-[#00D2D2]">0{idx + 1}</span>
                      <span>/ 0{WORKFLOW_TABS.length} · {tab.label}</span>
                    </span>
                    <h2 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-[46px] landing-dark:text-white">
                      {tab.title}
                    </h2>
                    <p className="max-w-lg text-[16px] leading-[1.7] font-normal text-zinc-600 landing-dark:text-zinc-300">
                      {tab.description}
                    </p>
                    <div className="pt-2">
                      <Link
                        to={ctaDestination}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111318] px-6 text-[13.5px] font-semibold text-white shadow-sm transition-all hover:scale-[1.02] hover:bg-[#0073EA] landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-[#00D2D2]"
                      >
                        {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Colorful Metrics & Testimonials Carousel */}
      <section
        id="testimonios"
        className="bg-white py-16 transition-colors duration-300 sm:py-24 landing-dark:bg-[#090A0F]"
      >
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <h2
            data-gsap="reveal-up"
            className="mx-auto max-w-2xl text-center font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl landing-dark:text-white"
          >
            Por qué los equipos comerciales eligen CRM Ventas
          </h2>

          <div
            data-gsap="testimonials-grid"
            className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
          >
            {orderedCards.map((card, index) => (
              <article
                key={`${card.brand}-${index}`}
                data-gsap="testimonial-card"
                className={`font-card flex min-h-[296px] flex-col justify-between rounded-2xl p-7 transition-transform duration-300 hover:-translate-y-1 ${card.bg}`}
              >
                {card.type === 'quote' ? (
                  <>
                    <div>
                      <span className="block font-display text-5xl leading-none font-bold text-[#00D2D2]">
                        “
                      </span>
                      <p className="mt-3 text-[15.5px] leading-[1.55] font-medium tracking-[-0.01em] text-white">
                        {card.quote}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                      <span className="text-xs font-medium text-zinc-300">{card.author}</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider">
                        {card.brand}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-black/10 px-2.5 py-1 text-[11px] font-semibold">
                        {card.tag}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold tracking-wider opacity-80">
                        {card.brand}
                      </span>
                    </div>
                    <div className="mt-10">
                      <p className="font-display text-5xl font-bold tracking-tight tabular-nums">
                        {card.metric}
                      </p>
                      <p className="mt-2 text-[14.5px] leading-snug font-medium opacity-90">
                        {card.subtitle}
                      </p>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>

          {/* Carousel Prev / Next Arrows */}
          <div className="mt-7 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handlePrevCarousel}
              aria-label="Anterior caso de éxito"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-900 hover:text-[#111318] landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-zinc-200 landing-dark:hover:border-white/40 landing-dark:hover:text-white"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handleNextCarousel}
              aria-label="Siguiente caso de éxito"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-900 hover:text-[#111318] landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-zinc-200 landing-dark:hover:border-white/40 landing-dark:hover:text-white"
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* 7. Pricing / Planes Section */}
      <section
        id="planes"
        className="border-t border-zinc-100 bg-white py-20 transition-colors duration-300 sm:py-24 landing-dark:border-white/10 landing-dark:bg-[#090A0F]"
      >
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl landing-dark:text-white">
                Planes diseñados para crecer contigo
              </h2>
              <p className="mt-2.5 text-sm text-zinc-600 landing-dark:text-zinc-400">
                Escala tu operación comercial con transparencia y control por usuario.
              </p>
            </div>

            {/* Yearly / Monthly Toggle */}
            <div className="inline-flex items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`cursor-pointer font-semibold transition-colors ${
                  billing === 'yearly'
                    ? 'text-[#0066FF] landing-dark:text-[#00D2D2]'
                    : 'text-zinc-500 hover:text-zinc-800 landing-dark:text-zinc-400 landing-dark:hover:text-white'
                }`}
              >
                Anual <span className="font-mono text-xs font-bold">AHORRA 33%</span>
              </button>
              <span className="text-zinc-300 landing-dark:text-zinc-600">|</span>
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`cursor-pointer font-medium transition-colors ${
                  billing === 'monthly'
                    ? 'font-semibold text-[#111318] landing-dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-800 landing-dark:text-zinc-400 landing-dark:hover:text-white'
                }`}
              >
                Mensual
              </button>
            </div>
          </div>

          <div
            data-gsap="pricing-grid"
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
          >
            {PRICING_TIERS.map((tier) => {
              const price = billing === 'yearly' ? tier.yearly : tier.monthly;
              return (
                <div
                  key={tier.name}
                  data-gsap="pricing-card"
                  className={`font-card relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 transition-colors landing-dark:bg-[#111521] ${
                    tier.popular
                      ? 'border-[#0066FF] shadow-[0_18px_45px_rgba(0,102,255,0.12)] landing-dark:border-[#00C2D1] landing-dark:shadow-[0_20px_55px_rgba(0,194,209,0.14)]'
                      : 'border-zinc-200 landing-dark:border-white/10'
                  }`}
                >
                  {tier.popular && (
                    <div className="-mx-6 -mt-6 mb-5 bg-[#101828] py-2 text-center font-mono text-[11px] font-semibold tracking-[0.08em] text-white uppercase landing-dark:bg-[#00C2D1] landing-dark:text-[#071018]">
                      Más Popular
                    </div>
                  )}

                  <div>
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#111318] landing-dark:text-white">
                      {tier.name}
                    </h3>
                    <p className="mt-2 min-h-[44px] text-[13px] leading-[1.55] text-zinc-500 landing-dark:text-zinc-400">
                      {tier.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-2">
                      {price !== null ? (
                        <>
                          {billing === 'yearly' && tier.monthly && (
                            <span className="text-xl font-medium text-zinc-400 line-through tabular-nums landing-dark:text-zinc-500">
                              ${tier.monthly}
                            </span>
                          )}
                          <span className="font-display text-4xl font-bold tracking-tight text-[#111318] tabular-nums landing-dark:text-white">
                            ${price}
                          </span>
                          <span className="text-xs leading-tight text-zinc-500 landing-dark:text-zinc-400">
                            usuario /<br />
                            mes
                          </span>
                        </>
                      ) : (
                        <p className="py-1.5 text-sm font-medium text-zinc-700 landing-dark:text-zinc-200">
                          Precio a medida para tu organización
                        </p>
                      )}
                    </div>

                    <Link
                      to={ctaDestination}
                      className={`mt-6 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                        tier.popular
                          ? 'bg-[#0073EA] text-white hover:bg-[#0060C7] landing-dark:bg-[#00C2D1] landing-dark:text-[#071018] landing-dark:hover:bg-[#2CE0EE]'
                          : 'border border-[#0073EA] bg-white text-[#0073EA] hover:bg-[#F0F7FF] landing-dark:border-white/20 landing-dark:bg-white/[0.04] landing-dark:text-white landing-dark:hover:border-white/40 landing-dark:hover:bg-white/10'
                      }`}
                    >
                      {tier.cta}
                    </Link>

                    <ul className="mt-6 space-y-2.5 border-t border-zinc-100 pt-5 text-[13px] leading-snug text-zinc-600 landing-dark:border-white/10 landing-dark:text-zinc-300">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <span
                            className="mt-0.5 font-bold text-[#0073EA] landing-dark:text-[#00D2D2]"
                            aria-hidden="true"
                          >
                            ✓
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions Accordion */}
      <section
        id="faq"
        data-gsap="reveal-up"
        className="border-t border-zinc-100 bg-white py-20 transition-colors duration-300 sm:py-24 landing-dark:border-white/10 landing-dark:bg-[#090A0F]"
      >
        <div className="mx-auto grid max-w-[1220px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl landing-dark:text-white">
              Preguntas
              <br />
              frecuentes
            </h2>
          </div>

          <div className="divide-y divide-zinc-200 border-y border-zinc-200 lg:col-span-7 landing-dark:divide-white/10 landing-dark:border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-card text-base font-semibold tracking-[-0.01em] text-[#111318] transition-colors hover:text-[#0066FF] landing-dark:text-zinc-100 landing-dark:hover:text-[#00D2D2]"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={`text-lg text-zinc-500 transition-transform duration-200 landing-dark:text-zinc-400 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      ⌄
                    </span>
                  </button>
                  {isOpen && (
                    <p className="pb-5 font-card text-[14.5px] leading-[1.7] text-zinc-600 landing-dark:text-zinc-400">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
