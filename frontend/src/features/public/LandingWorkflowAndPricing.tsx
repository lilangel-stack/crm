import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { InteractiveAsciiBackground } from '../../components/ui/InteractiveAsciiBackground';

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
  {
    type: 'metric' as const,
    bg: 'bg-[#10B981] text-[#051B14]',
    tag: 'Crecimiento comercial',
    metric: '15x',
    subtitle: 'retorno proyectado en cierre de cuentas',
    brand: 'VÉRTICE',
  },
  {
    type: 'quote' as const,
    bg: 'bg-[#3B28CC] text-white',
    quote:
      'El portal de clientes eliminó correos innecesarios y nos dio visibilidad total del avance de cada cuenta.',
    author: 'Carlos Salcedo, VP de Operaciones',
    brand: 'NOVA',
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

interface AnimatedPriceValueProps {
  value: number;
  delay?: number;
}

function AnimatedPriceValue({ value, delay = 0 }: AnimatedPriceValueProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const currentValRef = useRef(0);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);

  useLayoutEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      hasTriggeredRef.current = true;
      currentValRef.current = value;
      el.textContent = `$${value}`;
      return;
    }

    const runCount = (
      fromVal: number,
      toVal: number,
      animDelay: number,
      duration: number,
    ): void => {
      activeTweenRef.current?.kill();
      const counter = { val: fromVal };
      el.textContent = `$${Math.round(fromVal)}`;
      activeTweenRef.current = gsap.to(counter, {
        val: toVal,
        duration,
        delay: animDelay,
        ease: 'power2.out',
        onUpdate: () => {
          const rounded = Math.round(counter.val);
          currentValRef.current = rounded;
          el.textContent = `$${rounded}`;
        },
      });
    };

    // Once initial scroll reveal has happened, smoothly transition on Anual <-> Mensual toggle only
    if (hasTriggeredRef.current) {
      runCount(currentValRef.current, value, 0, 0.9);
      return () => {
        activeTweenRef.current?.kill();
      };
    }

    el.textContent = '$0';
    currentValRef.current = 0;

    const target = el.closest('[data-gsap="pricing-grid"]') ?? el;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting || hasTriggeredRef.current) return;
        hasTriggeredRef.current = true;
        observer.disconnect();
        runCount(0, value, 0.45 + delay, 2.6);
      },
      { threshold: 0.3 },
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
      activeTweenRef.current?.kill();
    };
  }, [value, delay]);

  return (
    <span
      ref={spanRef}
      data-gsap="price-counter"
      className="font-display text-[42px] leading-none font-bold tracking-tight text-white tabular-nums"
    >
      $0
    </span>
  );
}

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
  const testimonialTrackRef = useRef<HTMLDivElement | null>(null);
  const carouselBusyRef = useRef<boolean>(false);
  const carouselPendingActionRef = useRef<'reset' | 'from-prev' | null>(null);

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
            start: 'top 72px',
            end: '+=1900',
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
            refreshPriority: 1,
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
      return;
    }

    const track = workflowTrackRef.current;
    if (track) {
      gsap.to(track, {
        xPercent: -index * 25,
        duration: 0.48,
        ease: 'power3.out',
      });
    }
  };

  const getCarouselStepWidth = (): number => {
    const track = testimonialTrackRef.current;
    if (!track) return 320;
    const firstCard = track.firstElementChild as HTMLElement | null;
    if (!firstCard) return 320;
    const styles = window.getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || '20') || 20;
    return firstCard.getBoundingClientRect().width + gap;
  };

  useLayoutEffect(() => {
    const track = testimonialTrackRef.current;
    const action = carouselPendingActionRef.current;
    if (!track || !action) return;
    carouselPendingActionRef.current = null;

    if (action === 'reset') {
      gsap.set(track, { x: 0 });
      carouselBusyRef.current = false;
      return;
    }

    if (action === 'from-prev') {
      const step = getCarouselStepWidth();
      const firstCard = track.firstElementChild as HTMLElement | null;
      gsap.set(track, { x: -step });
      gsap.to(track, {
        x: 0,
        duration: 0.55,
        ease: 'power3.out',
        onComplete: () => {
          carouselBusyRef.current = false;
        },
      });
      if (firstCard) {
        gsap.fromTo(
          firstCard,
          { scale: 0.93, opacity: 0.55 },
          { scale: 1, opacity: 1, duration: 0.52, ease: 'power3.out', clearProps: 'transform,opacity' },
        );
      }
    }
  }, [carouselOffset]);

  const handlePrevCarousel = (): void => {
    if (carouselBusyRef.current) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setCarouselOffset((prev) => (prev === 0 ? TESTIMONIAL_CARDS.length - 1 : prev - 1));
      return;
    }
    carouselBusyRef.current = true;
    carouselPendingActionRef.current = 'from-prev';
    setCarouselOffset((prev) => (prev === 0 ? TESTIMONIAL_CARDS.length - 1 : prev - 1));
  };

  const handleNextCarousel = (): void => {
    if (carouselBusyRef.current) return;
    const track = testimonialTrackRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!track || prefersReducedMotion) {
      setCarouselOffset((prev) => (prev + 1) % TESTIMONIAL_CARDS.length);
      return;
    }

    carouselBusyRef.current = true;
    const step = getCarouselStepWidth();
    const visibleCount = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 2 : 1;
    const enteringCard = track.children[visibleCount] as HTMLElement | undefined;

    if (enteringCard) {
      gsap.fromTo(
        enteringCard,
        { scale: 0.93, opacity: 0.55 },
        { scale: 1, opacity: 1, duration: 0.52, ease: 'power3.out', clearProps: 'transform,opacity' },
      );
    }

    gsap.to(track, {
      x: -step,
      duration: 0.55,
      ease: 'power3.out',
      onComplete: () => {
        carouselPendingActionRef.current = 'reset';
        setCarouselOffset((prev) => (prev + 1) % TESTIMONIAL_CARDS.length);
      },
    });
  };

  const handleJumpCarousel = (targetIndex: number): void => {
    if (carouselBusyRef.current || targetIndex === carouselOffset) return;
    const track = testimonialTrackRef.current;
    setCarouselOffset(targetIndex);
    if (track) {
      gsap.fromTo(
        track.children,
        { y: 18, opacity: 0.45, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.48,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }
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
        className="relative z-20 flex flex-col justify-center overflow-x-clip bg-white py-16 transition-colors duration-300 sm:py-20 lg:min-h-[calc(100vh-72px)] lg:py-12 landing-dark:bg-[#090A0F]"
      >
        <div className="mx-auto w-full max-w-[1220px] px-4 sm:px-6 lg:px-8">
          {/* Responsive 2x2 Mobile / 4-Column Desktop Pill Tab Switcher */}
          <div
            role="tablist"
            aria-label="Etapas del ciclo comercial"
            className="relative mx-auto grid w-full grid-cols-2 gap-1.5 rounded-2xl bg-[#F0F2F5] p-1.5 sm:gap-2 sm:rounded-3xl sm:p-2 lg:grid-cols-4 lg:gap-0 lg:rounded-full landing-dark:border landing-dark:border-white/10 landing-dark:bg-[#111521]"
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
                  className={`relative z-10 cursor-pointer rounded-xl px-2.5 py-2.5 text-center font-card text-[12.5px] leading-tight font-semibold tracking-[-0.01em] transition-colors sm:rounded-full sm:px-4 sm:py-3 sm:text-[14px] lg:whitespace-nowrap ${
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
          <div className="mt-5 w-full overflow-hidden rounded-[24px] border border-zinc-200/70 bg-[#EFF2F6] transition-colors duration-300 sm:mt-6 sm:rounded-[28px] landing-dark:border-white/10 landing-dark:bg-[#111521]">
            <div ref={workflowTrackRef} className="flex w-[400%] will-change-transform">
              {WORKFLOW_TABS.map((tab, idx) => (
                <div
                  key={tab.id}
                  className="grid w-1/4 min-w-0 shrink-0 items-center gap-7 p-4 sm:gap-10 sm:p-10 lg:grid-cols-12 lg:p-12"
                >
                  {/* Left Visual Flowchart Card — upgraded typography & UX */}
                  <div className="font-card min-w-0 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_14px_40px_rgba(17,19,24,0.06)] sm:p-8 lg:col-span-6 landing-dark:border-white/10 landing-dark:bg-[#0B0E17] landing-dark:shadow-[0_18px_48px_rgba(0,0,0,0.5)]">
                    <div className="flex flex-col items-center">
                      {/* Trigger Node */}
                      <div className="relative flex w-full max-w-[320px] items-center gap-3 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2.5 shadow-xs sm:gap-3.5 sm:px-4 sm:py-3 landing-dark:border-white/12 landing-dark:bg-[#131826]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00D2D2] text-xs font-bold text-[#071018]">
                          ⚡
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] font-semibold tracking-[0.12em] text-zinc-400 uppercase sm:text-[9.5px] landing-dark:text-zinc-500">
                            Disparador
                          </span>
                          <span className="block truncate text-[12.5px] font-semibold tracking-[-0.015em] text-[#111318] sm:text-[13.5px] landing-dark:text-white">
                            {tab.nodes.trigger}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-4 w-px bg-zinc-300 sm:h-5 landing-dark:bg-white/15"
                        aria-hidden="true"
                      />

                      {/* Step 1 Node */}
                      <div className="flex w-full max-w-[320px] items-center gap-3 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2.5 shadow-xs sm:gap-3.5 sm:px-4 sm:py-3 landing-dark:border-white/12 landing-dark:bg-[#131826]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700 landing-dark:bg-sky-500/20 landing-dark:text-sky-300">
                          ✓
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] font-semibold tracking-[0.12em] text-zinc-400 uppercase sm:text-[9.5px] landing-dark:text-zinc-500">
                            Acción automática
                          </span>
                          <span className="block truncate text-[12px] font-medium tracking-[-0.01em] text-zinc-700 sm:text-[13px] landing-dark:text-zinc-200">
                            {tab.nodes.step1}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-4 w-px bg-zinc-300 sm:h-5 landing-dark:bg-white/15"
                        aria-hidden="true"
                      />

                      {/* Decision Node */}
                      <div className="flex w-full max-w-[320px] items-center gap-3 rounded-xl border border-sky-200 bg-[#F2F9FF] px-3.5 py-2.5 shadow-xs sm:gap-3.5 sm:px-4 sm:py-3 landing-dark:border-sky-400/30 landing-dark:bg-[#0E2036]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0066FF] text-xs font-bold text-white">
                          ◆
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] font-semibold tracking-[0.12em] text-sky-600 uppercase sm:text-[9.5px] landing-dark:text-sky-300">
                            Condición
                          </span>
                          <span className="block truncate text-[12.5px] font-semibold tracking-[-0.015em] text-[#111318] sm:text-[13.5px] landing-dark:text-white">
                            {tab.nodes.condition}
                          </span>
                        </div>
                      </div>

                      {/* Branch Split */}
                      <div className="mt-4 grid w-full grid-cols-2 gap-2.5 sm:gap-3.5">
                        <div className="flex min-w-0 flex-col items-center">
                          <span className="mb-2 rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-800 uppercase landing-dark:bg-emerald-500/20 landing-dark:text-emerald-300">
                            Sí
                          </span>
                          <div className="w-full rounded-xl border border-[#8CD8FF] bg-[#EBF8FF] px-2.5 py-2 text-center text-[11.5px] leading-snug font-semibold tracking-[-0.01em] break-words text-[#111318] sm:px-3 sm:py-2.5 sm:text-[12.5px] landing-dark:border-cyan-400/35 landing-dark:bg-[#0D2538] landing-dark:text-cyan-100">
                            {tab.nodes.yesBranch}
                          </div>
                          <div
                            className="h-3.5 w-px bg-zinc-300 sm:h-4 landing-dark:bg-white/15"
                            aria-hidden="true"
                          />
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-center text-[11px] leading-snug font-medium break-words text-zinc-700 sm:px-3 sm:py-2.5 sm:text-[12px] landing-dark:border-white/12 landing-dark:bg-[#131826] landing-dark:text-zinc-200">
                            {tab.nodes.yesFollowUp}
                          </div>
                        </div>

                        <div className="flex min-w-0 flex-col items-center">
                          <span className="mb-2 rounded-full bg-zinc-200/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-600 uppercase landing-dark:bg-white/10 landing-dark:text-zinc-300">
                            No
                          </span>
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-center text-[11px] leading-snug font-medium break-words text-zinc-700 sm:px-3 sm:py-2.5 sm:text-[12px] landing-dark:border-white/12 landing-dark:bg-[#131826] landing-dark:text-zinc-300">
                            {tab.nodes.noBranch}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Editorial Description — refined typographic hierarchy */}
                  <div className="font-card min-w-0 space-y-4 sm:space-y-5 lg:col-span-6 lg:pl-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-zinc-600 uppercase shadow-2xs sm:px-3.5 sm:text-[11px] landing-dark:border-white/12 landing-dark:bg-white/[0.06] landing-dark:text-zinc-300">
                      <span className="text-[#0073EA] landing-dark:text-[#00D2D2]">0{idx + 1}</span>
                      <span>/ 0{WORKFLOW_TABS.length} · {tab.label}</span>
                    </span>
                    <h2 className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.03em] text-[#111318] sm:text-4xl lg:text-[46px] landing-dark:text-white">
                      {tab.title}
                    </h2>
                    <p className="max-w-lg text-[14.5px] leading-[1.65] font-normal text-zinc-600 sm:text-[16px] sm:leading-[1.7] landing-dark:text-zinc-300">
                      {tab.description}
                    </p>
                    <div className="pt-1 sm:pt-2">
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

      {/* Soft ambient divider between Workflow and Testimonials */}
      <div
        aria-hidden="true"
        className="h-14 bg-gradient-to-b from-white via-zinc-50/70 to-white transition-colors duration-300 landing-dark:from-[#090A0F] landing-dark:via-white/[0.025] landing-dark:to-[#090A0F]"
      />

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

          <div data-gsap="testimonials-grid" className="mt-12 overflow-hidden py-3 -my-3">
            <div ref={testimonialTrackRef} className="flex gap-5 will-change-transform">
              {orderedCards.map((card) => (
                <article
                  key={card.brand}
                  data-gsap="testimonial-card"
                  className={`font-card flex min-h-[296px] w-full shrink-0 flex-col justify-between rounded-2xl p-7 transition-transform duration-300 hover:-translate-y-1.5 md:w-[calc(50%-10px)] lg:w-[calc(25%-15px)] ${card.bg}`}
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
          </div>

          {/* Carousel Pagination Dots + Animated Prev / Next Controls */}
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Indicadores de casos de éxito">
              {TESTIMONIAL_CARDS.map((card, idx) => {
                const active = idx === carouselOffset;
                return (
                  <button
                    key={card.brand}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Ver caso ${card.brand}`}
                    onClick={() => handleJumpCarousel(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      active
                        ? 'w-7 bg-[#111318] landing-dark:bg-[#00D2D2]'
                        : 'w-2 bg-zinc-300 hover:bg-zinc-400 landing-dark:bg-white/20 landing-dark:hover:bg-white/40'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrevCarousel}
                aria-label="Anterior caso de éxito"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-all duration-200 hover:scale-105 hover:border-zinc-900 hover:text-[#111318] active:scale-90 landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-zinc-200 landing-dark:hover:border-[#00D2D2] landing-dark:hover:text-white"
              >
                ←
              </button>
              <button
                type="button"
                onClick={handleNextCarousel}
                aria-label="Siguiente caso de éxito"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-all duration-200 hover:scale-105 hover:border-zinc-900 hover:text-[#111318] active:scale-90 landing-dark:border-white/15 landing-dark:bg-white/[0.05] landing-dark:text-zinc-200 landing-dark:hover:border-[#00D2D2] landing-dark:hover:text-white"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth compact fade transition from Testimonials into full-bleed Obsidian Pricing */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-white to-[#08080a] transition-colors duration-300 sm:h-12 landing-dark:from-[#090A0F] landing-dark:to-[#090A0F]"
      />

      {/* 7. Pricing / Planes Section — Full-bleed Obsidian with Live Mouse-Interactive ASCII Background */}
      <section
        id="planes"
        className="relative overflow-hidden bg-[#08080a] py-20 text-zinc-100 sm:py-28"
      >
        {/* Interactive mouse-reactive ASCII matrix background (same engine as Login / Register) */}
        <InteractiveAsciiBackground contained />

        {/* Soft top & bottom edge fades so ASCII dots and radial glow never form a sharp horizontal border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 bg-gradient-to-b from-[#08080a] via-[#08080a]/75 to-transparent landing-dark:from-[#090A0F] landing-dark:via-[#090A0F]/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-[#08080a] via-[#08080a]/75 to-transparent landing-dark:from-[#090A0F] landing-dark:via-[#090A0F]/75"
        />

        {/* Subtle ambient monochrome glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_18%,rgba(255,255,255,0.06),transparent_70%)]"
        />

        {/* Subtle decorative halftone fluted column on the right edge (AuthLayout homage) */}
        <svg
          viewBox="0 0 180 520"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 z-0 hidden h-full w-48 opacity-25 lg:block"
          preserveAspectRatio="xMaxYMid slice"
        >
          <defs>
            <pattern id="pricing-halftone" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="1.8" cy="1.8" r="1.1" fill="#d4d4d8" />
            </pattern>
          </defs>
          <path d="M36 24 H156 L144 48 H138 L132 74 H60 L54 48 H48 Z" fill="url(#pricing-halftone)" opacity="0.7" />
          <rect x="64" y="84" width="14" height="410" fill="url(#pricing-halftone)" opacity="0.85" />
          <rect x="86" y="84" width="10" height="410" fill="url(#pricing-halftone)" opacity="0.5" />
          <rect x="104" y="84" width="8" height="410" fill="url(#pricing-halftone)" opacity="0.28" />
          <path d="M54 498 H142 L154 518 H42 Z" fill="url(#pricing-halftone)" opacity="0.65" />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {/* Top Header Bar matching AuthLayout header details */}
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.10] bg-[#0e0e10]/85 px-3.5 py-1.5 backdrop-blur-sm">
                <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="h-4 w-4 text-white">
                  <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="2.8" />
                  <path
                    d="M8.5 24.5C13.5 18 20.5 13 28.5 11.5"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-zinc-300 uppercase">
                  CRM Ventas · Arquitectura & Planes
                </span>
              </div>

              <h2 className="mt-5 font-display text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Planes diseñados para crecer contigo
              </h2>
              <p className="mt-3 max-w-xl font-card text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                Control total de clientes, ventas y operaciones en un entorno minimalista y seguro
                con facturación transparente por usuario.
              </p>
            </div>

            {/* Obsidian Segmented Billing Switcher */}
            <div className="inline-flex items-center rounded-full border border-white/[0.10] bg-[#0e0e10]/90 p-1.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  billing === 'yearly'
                    ? 'bg-white text-[#08080a] shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>Anual</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    billing === 'yearly'
                      ? 'bg-[#08080a] text-white'
                      : 'bg-white/[0.08] text-zinc-200'
                  }`}
                >
                  -33%
                </span>
              </button>
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  billing === 'monthly'
                    ? 'bg-white text-[#08080a] shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Mensual
              </button>
            </div>
          </div>

          {/* 4 Obsidian Architectural Bento Cards */}
          <div
            data-gsap="pricing-grid"
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
          >
            {PRICING_TIERS.map((tier, idx) => {
              const price = billing === 'yearly' ? tier.yearly : tier.monthly;
              return (
                <div
                  key={tier.name}
                  data-gsap="pricing-card"
                  className={`font-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 ${
                    tier.popular
                      ? 'border-white/35 bg-[#121216]/90 shadow-[0_24px_70px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.08)]'
                      : 'border-white/[0.09] bg-[#0e0e10]/85 hover:border-white/22 hover:bg-[#131317]/90'
                  }`}
                >
                  {/* Top subtle studio sheen for Popular Pro card */}
                  {tier.popular && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.14),transparent_72%)]"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
                        0{idx + 1} · Plan
                      </span>
                      {tier.popular && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-[#08080a] uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#08080a]" />
                          Más Popular
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3.5 font-display text-2xl font-semibold tracking-[-0.025em] text-white">
                      {tier.name}
                    </h3>
                    <p className="mt-2 min-h-[46px] text-[13px] leading-[1.6] text-zinc-400">
                      {tier.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-2.5">
                      {price !== null ? (
                        <>
                          {billing === 'yearly' && tier.monthly && (
                            <span className="text-lg font-medium text-zinc-600 line-through tabular-nums">
                              ${tier.monthly}
                            </span>
                          )}
                          <AnimatedPriceValue value={price} delay={idx * 0.2} />
                          <span className="font-mono text-[10.5px] leading-tight text-zinc-500 uppercase">
                            usr /<br />
                            mes
                          </span>
                        </>
                      ) : (
                        <p className="py-2 text-sm font-medium text-zinc-200">
                          Precio a medida para tu organización
                        </p>
                      )}
                    </div>

                    <Link
                      to={ctaDestination}
                      className={`mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13.5px] font-semibold transition-all duration-200 ${
                        tier.popular
                          ? 'bg-white text-[#08080a] shadow-[0_8px_24px_rgba(255,255,255,0.16)] hover:bg-zinc-200'
                          : 'border border-white/[0.14] bg-white/[0.04] text-zinc-100 hover:border-white/35 hover:bg-white hover:text-[#08080a]'
                      }`}
                    >
                      <span>{tier.cta}</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    {/* Hairline divider matching Login/Register */}
                    <div className="my-6 flex items-center gap-2.5">
                      <div className="h-px flex-1 bg-white/[0.08]" />
                      <span className="font-mono text-[9.5px] tracking-[0.14em] text-zinc-600 uppercase">
                        Incluye
                      </span>
                      <div className="h-px flex-1 bg-white/[0.08]" />
                    </div>

                    <ul className="space-y-3 text-[13px] leading-snug text-zinc-300">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              tier.popular
                                ? 'bg-white text-[#08080a]'
                                : 'border border-white/20 bg-white/[0.06] text-zinc-200'
                            }`}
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

          {/* Security Footer Line echoing AuthLayout */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-zinc-500">
            <p className="font-mono text-[11px] text-zinc-500">
              Sesiones JWT + Refresh Token rotatorio HttpOnly · RBAC verificado en servidor ·
              Auditoría inmutable.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              ¿Ya tienes cuenta? Iniciar sesión →
            </Link>
          </div>
        </div>
      </section>

      {/* Smooth compact fade transition from Obsidian Pricing into FAQ */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-[#08080a] to-white transition-colors duration-300 sm:h-12 landing-dark:from-[#090A0F] landing-dark:to-[#090A0F]"
      />

      {/* 8. Frequently Asked Questions Accordion */}
      <section
        id="faq"
        data-gsap="reveal-up"
        className="bg-white py-20 transition-colors duration-300 sm:py-24 landing-dark:bg-[#090A0F]"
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
