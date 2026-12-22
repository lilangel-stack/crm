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
      {/* 5. Interactive Scroll-Driven 4-Tab Lifecycle Workflow Showcase (Frame 14) */}
      <section
        id="flujos"
        ref={workflowSectionRef}
        className="bg-white py-16 sm:py-20 lg:py-16"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          {/* Desktop 4-Column Pill Tab Switcher with GSAP Sliding Highlight */}
          <div
            role="tablist"
            aria-label="Etapas del ciclo comercial"
            className="relative mx-auto grid grid-cols-2 gap-2 rounded-3xl bg-[#F0F2F5] p-2 lg:grid-cols-4 lg:gap-0 lg:rounded-full"
          >
            {/* Sliding sky-blue active pill on desktop */}
            <div
              ref={workflowPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 left-2 hidden w-[calc(25%-4px)] rounded-full bg-[#8CD8FF] shadow-xs lg:block"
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
                  className={`relative z-10 cursor-pointer rounded-full px-4 py-3 text-center text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#8CD8FF] text-[#111318] lg:bg-transparent'
                      : 'text-zinc-600 hover:text-[#111318]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Sliding Workflow Viewport */}
          <div className="mt-6 overflow-hidden rounded-[28px] bg-[#ECEEF2]">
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
                  {/* Left Visual Flowchart Card */}
                  <div className="rounded-2xl bg-white p-6 shadow-[0_12px_36px_rgba(17,19,24,0.06)] sm:p-8 lg:col-span-6">
                    <div className="flex flex-col items-center">
                      {/* Trigger Node */}
                      <div className="relative flex w-full max-w-[290px] items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-xs">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#00D2D2] text-xs font-bold text-white">
                          ⚡
                        </span>
                        <span className="text-xs font-semibold text-[#111318]">
                          {tab.nodes.trigger}
                        </span>
                      </div>

                      <div className="h-6 w-px bg-zinc-300" aria-hidden="true" />

                      {/* Step 1 Node */}
                      <div className="flex w-full max-w-[290px] items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-xs">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                          ✓
                        </span>
                        <span className="text-xs font-medium text-zinc-700">
                          {tab.nodes.step1}
                        </span>
                      </div>

                      <div className="h-6 w-px bg-zinc-300" aria-hidden="true" />

                      {/* Decision Node */}
                      <div className="flex w-full max-w-[290px] items-center gap-3 rounded-xl border border-sky-200 bg-[#F4FAFF] px-4 py-3 shadow-xs">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0066FF] text-xs font-bold text-white">
                          ◆
                        </span>
                        <span className="text-xs font-semibold text-[#111318]">
                          {tab.nodes.condition}
                        </span>
                      </div>

                      {/* Branch Split */}
                      <div className="mt-4 grid w-full grid-cols-2 gap-3">
                        <div className="flex flex-col items-center">
                          <span className="mb-2 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Sí
                          </span>
                          <div className="w-full rounded-xl border border-[#8CD8FF] bg-[#EBF8FF] px-3 py-2.5 text-center text-[11px] font-semibold text-[#111318]">
                            {tab.nodes.yesBranch}
                          </div>
                          <div className="h-4 w-px bg-zinc-300" aria-hidden="true" />
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center text-[11px] font-medium text-zinc-700">
                            {tab.nodes.yesFollowUp}
                          </div>
                        </div>

                        <div className="flex flex-col items-center">
                          <span className="mb-2 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-600">
                            No
                          </span>
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center text-[11px] font-medium text-zinc-700">
                            {tab.nodes.noBranch}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Editorial Description */}
                  <div className="space-y-5 lg:col-span-6 lg:pl-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-zinc-600">
                      <span className="text-[#0073EA]">0{idx + 1}</span>
                      <span>/ 0{WORKFLOW_TABS.length} · {tab.label}</span>
                    </span>
                    <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-[#111318] sm:text-5xl">
                      {tab.title}
                    </h2>
                    <p className="max-w-lg text-base leading-relaxed text-zinc-600">
                      {tab.description}
                    </p>
                    <div className="pt-2">
                      <Link
                        to={ctaDestination}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#111318] transition-colors hover:text-[#0066FF]"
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

      {/* 6. Colorful Metrics & Testimonials Carousel (Frames 15 & 16) */}
      <section id="testimonios" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <h2
            data-gsap="reveal-up"
            className="mx-auto max-w-2xl text-center font-display text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-[#111318] sm:text-5xl"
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
                className={`flex min-h-[290px] flex-col justify-between rounded-2xl p-7 transition-transform duration-300 hover:-translate-y-1 ${card.bg}`}
              >
                {card.type === 'quote' ? (
                  <>
                    <div>
                      <span className="block font-display text-5xl leading-none font-bold text-[#00D2D2]">
                        “
                      </span>
                      <p className="mt-3 text-base leading-snug font-medium text-white">
                        {card.quote}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                      <span className="text-xs text-zinc-300">{card.author}</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-wider">
                        {card.brand}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-black/10 px-2.5 py-1 text-[11px] font-medium">
                        {card.tag}
                      </span>
                      <span className="text-[11px] font-bold tracking-wider opacity-75">
                        {card.brand}
                      </span>
                    </div>
                    <div className="mt-10">
                      <p className="font-display text-5xl font-semibold tracking-tight tabular-nums">
                        {card.metric}
                      </p>
                      <p className="mt-2 text-sm leading-snug font-medium opacity-90">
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
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-900 hover:text-[#111318]"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handleNextCarousel}
              aria-label="Siguiente caso de éxito"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-900 hover:text-[#111318]"
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* 7. Pricing / Planes Section (Frame 05) */}
      <section id="planes" className="border-t border-zinc-100 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-[#111318] sm:text-5xl">
                Planes diseñados para crecer contigo
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                Escala tu operación comercial con transparencia y control por usuario.
              </p>
            </div>

            {/* Yearly / Monthly Toggle matching Frame 05 */}
            <div className="inline-flex items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`cursor-pointer font-semibold transition-colors ${
                  billing === 'yearly' ? 'text-[#0066FF]' : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Anual <span className="text-xs font-bold">AHORRA 33%</span>
              </button>
              <span className="text-zinc-300">|</span>
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`cursor-pointer font-medium transition-colors ${
                  billing === 'monthly' ? 'text-[#111318] font-semibold' : 'text-zinc-500 hover:text-zinc-800'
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
                  className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 ${
                    tier.popular
                      ? 'border-[#0066FF] shadow-[0_18px_45px_rgba(0,102,255,0.12)]'
                      : 'border-zinc-200'
                  }`}
                >
                  {tier.popular && (
                    <div className="-mx-6 -mt-6 mb-5 bg-[#101828] py-2 text-center text-xs font-semibold text-white">
                      Más Popular
                    </div>
                  )}

                  <div>
                    <h3 className="text-xl font-semibold text-[#111318]">{tier.name}</h3>
                    <p className="mt-2 min-h-[42px] text-xs leading-relaxed text-zinc-500">
                      {tier.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-2">
                      {price !== null ? (
                        <>
                          {billing === 'yearly' && tier.monthly && (
                            <span className="text-xl font-medium text-zinc-400 line-through tabular-nums">
                              ${tier.monthly}
                            </span>
                          )}
                          <span className="font-display text-4xl font-semibold tracking-tight text-[#111318] tabular-nums">
                            ${price}
                          </span>
                          <span className="text-xs leading-tight text-zinc-500">
                            usuario /<br />
                            mes
                          </span>
                        </>
                      ) : (
                        <p className="py-1.5 text-sm font-medium text-zinc-700">
                          Precio a medida para tu organización
                        </p>
                      )}
                    </div>

                    <Link
                      to={ctaDestination}
                      className={`mt-6 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-medium transition-colors ${
                        tier.popular
                          ? 'bg-[#0073EA] text-white hover:bg-[#0060C7]'
                          : 'border border-[#0073EA] bg-white text-[#0073EA] hover:bg-[#F0F7FF]'
                      }`}
                    >
                      {tier.cta}
                    </Link>

                    <ul className="mt-6 space-y-2.5 border-t border-zinc-100 pt-5 text-xs text-zinc-600">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <span className="mt-0.5 text-[#0073EA]" aria-hidden="true">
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

      {/* 8. Frequently Asked Questions Accordion (Frames 04, 17, 18) */}
      <section id="faq" data-gsap="reveal-up" className="border-t border-zinc-100 bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1220px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl leading-[1.08] font-normal tracking-[-0.03em] text-[#111318] sm:text-5xl">
              Preguntas
              <br />
              frecuentes
            </h2>
          </div>

          <div className="divide-y divide-zinc-200 border-y border-zinc-200 lg:col-span-7">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-medium text-[#111318] transition-colors hover:text-[#0066FF]"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={`text-lg text-zinc-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      ⌄
                    </span>
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-zinc-600">{item.answer}</p>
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
