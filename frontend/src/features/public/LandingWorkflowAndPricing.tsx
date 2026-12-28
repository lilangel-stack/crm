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
    bg: 'border border-sky-200/80 bg-gradient-to-br from-white/85 via-[#EEF5FF]/74 to-[#E0EEFF]/62 text-[#0F172A] shadow-[0_22px_60px_rgba(37,99,235,0.09),inset_0_1px_1px_rgba(255,255,255,0.95)] landing-dark:border-white/[0.12] landing-dark:from-[#16233E]/68 landing-dark:via-[#0F182D]/60 landing-dark:to-[#0A1020]/72 landing-dark:text-white landing-dark:shadow-[0_26px_75px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]',
    orb: 'bg-[radial-gradient(circle,rgba(59,130,246,0.24),transparent_70%)] landing-dark:bg-[radial-gradient(circle,rgba(56,189,248,0.26),transparent_70%)]',
    sheen: 'via-white/95 landing-dark:via-sky-200/40',
    accent: 'text-[#2563EB] landing-dark:text-sky-300',
    tagCls:
      'border border-sky-300/60 bg-white/65 text-sky-900 landing-dark:border-sky-300/20 landing-dark:bg-sky-400/12 landing-dark:text-sky-200',
    quote:
      'Ahora tenemos menos trabajo manual y datos mucho más confiables. Eso nos permite cerrar ventas con total claridad.',
    author: 'Laura Méndez, Directora Comercial',
    brand: 'AURUM',
  },
  {
    type: 'metric' as const,
    bg: 'border border-cyan-200/80 bg-gradient-to-br from-white/85 via-[#ECFAFF]/74 to-[#DCF2FE]/64 text-[#0F172A] shadow-[0_22px_60px_rgba(14,165,233,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] landing-dark:border-white/[0.12] landing-dark:from-[#10273E]/66 landing-dark:via-[#0D1B2E]/60 landing-dark:to-[#0A1120]/72 landing-dark:text-white landing-dark:shadow-[0_26px_75px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]',
    orb: 'bg-[radial-gradient(circle,rgba(14,165,233,0.26),transparent_70%)] landing-dark:bg-[radial-gradient(circle,rgba(34,211,238,0.26),transparent_70%)]',
    sheen: 'via-white/95 landing-dark:via-cyan-200/40',
    accent: 'text-[#0284C7] landing-dark:text-cyan-300',
    tagCls:
      'border border-cyan-300/60 bg-white/65 text-cyan-900 landing-dark:border-cyan-300/20 landing-dark:bg-cyan-400/12 landing-dark:text-cyan-200',
    tag: 'Servicios profesionales',
    metric: '60%',
    subtitle: 'mejora en seguimiento de oportunidades',
    brand: 'MERIDIANO',
  },
  {
    type: 'metric' as const,
    bg: 'border border-indigo-200/80 bg-gradient-to-br from-white/85 via-[#F1F4FF]/74 to-[#E6ECFF]/64 text-[#0F172A] shadow-[0_22px_60px_rgba(99,102,241,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] landing-dark:border-white/[0.12] landing-dark:from-[#1A2142]/66 landing-dark:via-[#121832]/60 landing-dark:to-[#0A1020]/72 landing-dark:text-white landing-dark:shadow-[0_26px_75px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]',
    orb: 'bg-[radial-gradient(circle,rgba(99,102,241,0.24),transparent_70%)] landing-dark:bg-[radial-gradient(circle,rgba(129,140,248,0.26),transparent_70%)]',
    sheen: 'via-white/95 landing-dark:via-indigo-200/40',
    accent: 'text-[#4F46E5] landing-dark:text-indigo-300',
    tagCls:
      'border border-indigo-300/60 bg-white/65 text-indigo-900 landing-dark:border-indigo-300/20 landing-dark:bg-indigo-400/12 landing-dark:text-indigo-200',
    tag: 'Operación B2B',
    metric: '3x',
    subtitle: 'velocidad en asignación de cartera',
    brand: 'ANDES TECH',
  },
  {
    type: 'metric' as const,
    bg: 'border border-teal-200/80 bg-gradient-to-br from-white/85 via-[#ECFEFF]/74 to-[#DCFCE7]/58 text-[#0F172A] shadow-[0_22px_60px_rgba(20,184,166,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] landing-dark:border-white/[0.12] landing-dark:from-[#0F2A33]/66 landing-dark:via-[#0C1D28]/60 landing-dark:to-[#09121C]/72 landing-dark:text-white landing-dark:shadow-[0_26px_75px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]',
    orb: 'bg-[radial-gradient(circle,rgba(20,184,166,0.24),transparent_70%)] landing-dark:bg-[radial-gradient(circle,rgba(45,212,191,0.25),transparent_70%)]',
    sheen: 'via-white/95 landing-dark:via-teal-200/40',
    accent: 'text-[#0D9488] landing-dark:text-teal-300',
    tagCls:
      'border border-teal-300/60 bg-white/65 text-teal-900 landing-dark:border-teal-300/20 landing-dark:bg-teal-400/12 landing-dark:text-teal-200',
    tag: 'Control empresarial',
    metric: '100%',
    subtitle: 'trazabilidad en auditoría y RBAC',
    brand: 'SOLSTICE',
  },
  {
    type: 'metric' as const,
    bg: 'border border-emerald-200/80 bg-gradient-to-br from-white/85 via-[#ECFDF5]/74 to-[#DFF7F2]/62 text-[#0F172A] shadow-[0_22px_60px_rgba(16,185,129,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] landing-dark:border-white/[0.12] landing-dark:from-[#0F2B2A]/66 landing-dark:via-[#0C1D24]/60 landing-dark:to-[#09121A]/72 landing-dark:text-white landing-dark:shadow-[0_26px_75px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]',
    orb: 'bg-[radial-gradient(circle,rgba(16,185,129,0.22),transparent_70%)] landing-dark:bg-[radial-gradient(circle,rgba(52,211,153,0.24),transparent_70%)]',
    sheen: 'via-white/95 landing-dark:via-emerald-200/40',
    accent: 'text-[#059669] landing-dark:text-emerald-300',
    tagCls:
      'border border-emerald-300/60 bg-white/65 text-emerald-900 landing-dark:border-emerald-300/20 landing-dark:bg-emerald-400/12 landing-dark:text-emerald-200',
    tag: 'Crecimiento comercial',
    metric: '15x',
    subtitle: 'retorno proyectado en cierre de cuentas',
    brand: 'VÉRTICE',
  },
  {
    type: 'quote' as const,
    bg: 'border border-violet-200/80 bg-gradient-to-br from-white/85 via-[#F3F2FF]/74 to-[#E7E9FF]/62 text-[#0F172A] shadow-[0_22px_60px_rgba(124,58,237,0.09),inset_0_1px_1px_rgba(255,255,255,0.95)] landing-dark:border-white/[0.12] landing-dark:from-[#1D1B42]/68 landing-dark:via-[#12142F]/60 landing-dark:to-[#0A0E1E]/72 landing-dark:text-white landing-dark:shadow-[0_26px_75px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]',
    orb: 'bg-[radial-gradient(circle,rgba(139,92,246,0.22),transparent_70%)] landing-dark:bg-[radial-gradient(circle,rgba(167,139,250,0.24),transparent_70%)]',
    sheen: 'via-white/95 landing-dark:via-violet-200/40',
    accent: 'text-[#7C3AED] landing-dark:text-violet-300',
    tagCls:
      'border border-violet-300/60 bg-white/65 text-violet-900 landing-dark:border-violet-300/20 landing-dark:bg-violet-400/12 landing-dark:text-violet-200',
    quote:
      'El portal de clientes eliminó correos innecesarios y nos dio visibilidad total del avance de cada cuenta.',
    author: 'Carlos Salcedo, VP de Operaciones',
    brand: 'NOVA',
  },
];

const PRICING_TIERS = [
  {
    name: 'Plan Gratis',
    monthly: 0,
    yearly: 0,
    cta: 'Empezar ahora',
    popular: false,
    features: [
      'Hasta 1,000 contactos y clientes',
      'Pipeline comercial y etapas básicas',
      'Tareas y seguimiento diario',
      'Soporte por correo electrónico',
      'Seguridad básica por cuenta',
    ],
  },
  {
    name: 'Plan Estándar',
    monthly: 25,
    yearly: 17,
    cta: 'Empezar ahora',
    popular: true,
    features: [
      'Clientes y oportunidades ilimitadas',
      'Portales Admin, Empleado y Cliente',
      'Exportación de reportes y KPIs',
      'Matriz de roles y permisos (RBAC)',
      'Soporte prioritario por correo',
    ],
  },
  {
    name: 'Plan Pro',
    monthly: 41,
    yearly: 28,
    cta: 'Empezar ahora',
    popular: false,
    features: [
      'Todo lo incluido en Estándar',
      'Auditoría inmutable en tiempo real',
      'Analítica ejecutiva avanzada',
      'Soporte dedicado 24/7',
      'Controles anti-IDOR y cumplimiento',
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
      className="font-display text-[44px] leading-none font-bold tracking-[-0.03em] text-[#111318] tabular-nums sm:text-[50px] landing-dark:text-white"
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
          {/* Responsive 2x2 Mobile / 4-Column Desktop Pill Tab Switcher (Black Pill in Light Mode, White Pill in Dark Mode) */}
          <div
            role="tablist"
            aria-label="Etapas del ciclo comercial"
            className="relative mx-auto grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200/70 bg-[#ECEEF2] p-1.5 sm:gap-2 sm:rounded-3xl sm:p-2 lg:grid-cols-4 lg:gap-0 lg:rounded-full landing-dark:border-white/[0.09] landing-dark:bg-[#10121A]"
          >
            {/* Sliding active pill on desktop: black in light mode, pure white in dark mode */}
            <div
              ref={workflowPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 left-2 hidden w-[calc(25%-4px)] rounded-full bg-[#111318] shadow-[0_8px_22px_rgba(17,19,24,0.22)] lg:block landing-dark:bg-white landing-dark:shadow-[0_6px_22px_rgba(255,255,255,0.14)]"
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
                      ? 'bg-[#111318] text-white shadow-xs lg:bg-transparent lg:shadow-none landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:lg:bg-transparent'
                      : 'text-zinc-500 hover:text-[#111318] landing-dark:text-zinc-400 landing-dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Sliding Workflow Viewport — Refined Monochrome Editorial Cards */}
          <div className="mt-5 w-full overflow-hidden rounded-[26px] border border-zinc-200/80 bg-[#F5F6F8] shadow-[0_18px_50px_rgba(17,19,24,0.04)] transition-colors duration-300 sm:mt-6 sm:rounded-[30px] landing-dark:border-white/[0.09] landing-dark:bg-[#0B0D14] landing-dark:shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
            <div ref={workflowTrackRef} className="flex w-[400%] will-change-transform">
              {WORKFLOW_TABS.map((tab, idx) => (
                <div
                  key={tab.id}
                  className="grid w-1/4 min-w-0 shrink-0 items-center gap-7 p-4 sm:gap-10 sm:p-10 lg:grid-cols-12 lg:p-12"
                >
                  {/* Left Visual Flowchart Card — Architectural Dot-Grid Monochrome Bento */}
                  <div className="font-card relative min-w-0 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-[0_18px_45px_rgba(17,19,24,0.05)] sm:p-8 lg:col-span-6 landing-dark:border-white/[0.10] landing-dark:bg-[#07090F] landing-dark:shadow-[0_22px_55px_rgba(0,0,0,0.6)]">
                    {/* Subtle architectural dot grid inside card */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:16px_16px] landing-dark:opacity-[0.14] landing-dark:[background-image:radial-gradient(#ffffff_1px,transparent_1px)]"
                    />

                    <div className="relative z-10 flex flex-col items-center">
                      {/* Trigger Node */}
                      <div className="relative flex w-full max-w-[330px] items-center gap-3.5 rounded-2xl border border-zinc-200/90 bg-white/95 px-4 py-3 shadow-[0_4px_16px_rgba(17,19,24,0.04)] backdrop-blur-xs landing-dark:border-white/[0.12] landing-dark:bg-[#11141E]/95">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111318] text-xs font-bold text-white landing-dark:bg-white landing-dark:text-[#090A0F]">
                          ⚡
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] font-semibold tracking-[0.14em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                            Disparador
                          </span>
                          <span className="block truncate text-[13px] font-semibold tracking-[-0.015em] text-[#111318] sm:text-[13.5px] landing-dark:text-white">
                            {tab.nodes.trigger}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-5 w-px border-l border-dashed border-zinc-300 landing-dark:border-white/20"
                        aria-hidden="true"
                      />

                      {/* Step 1 Node */}
                      <div className="flex w-full max-w-[330px] items-center gap-3.5 rounded-2xl border border-zinc-200/90 bg-white/95 px-4 py-3 shadow-[0_4px_16px_rgba(17,19,24,0.04)] backdrop-blur-xs landing-dark:border-white/[0.12] landing-dark:bg-[#11141E]/95">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-xs font-bold text-[#111318] landing-dark:border-white/15 landing-dark:bg-white/[0.06] landing-dark:text-white">
                          ✓
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] font-semibold tracking-[0.14em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                            Acción automática
                          </span>
                          <span className="block truncate text-[12.5px] font-medium tracking-[-0.01em] text-zinc-700 sm:text-[13px] landing-dark:text-zinc-200">
                            {tab.nodes.step1}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-5 w-px border-l border-dashed border-zinc-300 landing-dark:border-white/20"
                        aria-hidden="true"
                      />

                      {/* Decision Node (High-Contrast Monochrome Highlight) */}
                      <div className="flex w-full max-w-[330px] items-center gap-3.5 rounded-2xl border border-zinc-900/15 bg-[#111318] px-4 py-3 text-white shadow-[0_12px_28px_rgba(17,19,24,0.16)] landing-dark:border-white/25 landing-dark:bg-white landing-dark:text-[#090A0F]">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xs font-bold text-white landing-dark:bg-[#090A0F]/10 landing-dark:text-[#090A0F]">
                          ◆
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[9px] font-semibold tracking-[0.14em] text-zinc-400 uppercase landing-dark:text-zinc-500">
                            Condición
                          </span>
                          <span className="block truncate text-[13px] font-semibold tracking-[-0.015em] sm:text-[13.5px]">
                            {tab.nodes.condition}
                          </span>
                        </div>
                      </div>

                      {/* Branch Split */}
                      <div className="mt-4 grid w-full grid-cols-2 gap-2.5 sm:gap-3.5">
                        <div className="flex min-w-0 flex-col items-center">
                          <span className="mb-2 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-700 uppercase landing-dark:bg-emerald-500/20 landing-dark:text-emerald-300">
                            Sí
                          </span>
                          <div className="w-full rounded-xl border border-zinc-900/15 bg-zinc-900/[0.04] px-2.5 py-2.5 text-center text-[11.5px] leading-snug font-semibold tracking-[-0.01em] break-words text-[#111318] sm:px-3 sm:text-[12.5px] landing-dark:border-white/20 landing-dark:bg-white/[0.08] landing-dark:text-white">
                            {tab.nodes.yesBranch}
                          </div>
                          <div
                            className="h-3.5 w-px border-l border-dashed border-zinc-300 sm:h-4 landing-dark:border-white/20"
                            aria-hidden="true"
                          />
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-center text-[11px] leading-snug font-medium break-words text-zinc-600 sm:px-3 sm:py-2.5 sm:text-[12px] landing-dark:border-white/10 landing-dark:bg-[#11141E] landing-dark:text-zinc-300">
                            {tab.nodes.yesFollowUp}
                          </div>
                        </div>

                        <div className="flex min-w-0 flex-col items-center">
                          <span className="mb-2 rounded-full bg-zinc-200/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-600 uppercase landing-dark:bg-white/10 landing-dark:text-zinc-400">
                            No
                          </span>
                          <div className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2.5 text-center text-[11px] leading-snug font-medium break-words text-zinc-600 sm:px-3 sm:text-[12px] landing-dark:border-white/10 landing-dark:bg-[#11141E] landing-dark:text-zinc-400">
                            {tab.nodes.noBranch}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Editorial Description — New Segmented Step Progress Indicator */}
                  <div className="font-card min-w-0 space-y-5 lg:col-span-6 lg:pl-6">
                    {/* Segmented 4-bar visual step presentation */}
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#111318] uppercase landing-dark:text-white">
                          Paso 0{idx + 1}
                        </span>
                        <span className="h-3 w-px bg-zinc-300 landing-dark:bg-white/15" />
                        <span className="text-xs font-medium text-zinc-500 landing-dark:text-zinc-400">
                          {tab.label}
                        </span>
                      </div>
                      <div className="flex max-w-[220px] items-center gap-1.5" aria-hidden="true">
                        {WORKFLOW_TABS.map((stepTab, stepIdx) => (
                          <span
                            key={stepTab.id}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              stepIdx <= idx
                                ? 'bg-[#111318] landing-dark:bg-white'
                                : 'bg-zinc-300/80 landing-dark:bg-white/15'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <h2 className="font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-4xl lg:text-[46px] landing-dark:text-white">
                      {tab.title}
                    </h2>
                    <p className="max-w-lg text-[14.5px] leading-[1.7] font-normal text-zinc-600 sm:text-[16px] landing-dark:text-zinc-400">
                      {tab.description}
                    </p>
                    <div className="pt-2">
                      <Link
                        to={ctaDestination}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111318] px-6 text-[13.5px] font-semibold text-white shadow-sm transition-all hover:scale-[1.02] hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-zinc-200"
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

      {/* 6. Glacial Glass Metrics & Testimonials Carousel */}
      <section
        id="testimonios"
        className="relative overflow-hidden bg-white py-16 transition-colors duration-300 sm:py-24 landing-dark:bg-[#090A0F]"
      >
        {/* Soft glacial ambient light behind frosted glass carousel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_80%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_80%,transparent_100%)]"
        >
          <div className="absolute top-20 left-[12%] h-[340px] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.16),transparent_70%)] blur-3xl landing-dark:bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.14),transparent_70%)]" />
          <div className="absolute right-[10%] bottom-12 h-[340px] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.14),transparent_70%)] blur-3xl landing-dark:bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.14),transparent_70%)]" />
        </div>

        <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <h2
            data-gsap="reveal-up"
            className="mx-auto max-w-2xl text-center font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl landing-dark:text-white"
          >
            Por qué los equipos comerciales eligen CRM Ventas
          </h2>

          <div data-gsap="testimonials-grid" className="mt-12 overflow-x-clip px-2 -mx-2 py-10 -my-10">
            <div ref={testimonialTrackRef} className="flex gap-5 will-change-transform">
              {orderedCards.map((card) => (
                <article
                  key={card.brand}
                  data-gsap="testimonial-card"
                  className={`font-card relative flex min-h-[296px] w-full shrink-0 flex-col justify-between overflow-hidden rounded-[26px] p-7 backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1.5 md:w-[calc(50%-10px)] lg:w-[calc(25%-15px)] ${card.bg}`}
                >
                  {/* Top glacial glass frost sheen */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${card.sheen}`}
                  />
                  {/* Internal glacial refraction orb */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-16 -right-14 h-48 w-48 rounded-full blur-2xl ${card.orb}`}
                  />

                  {card.type === 'quote' ? (
                    <>
                      <div className="relative z-10">
                        <span
                          className={`block font-display text-5xl leading-none font-bold ${card.accent}`}
                        >
                          “
                        </span>
                        <p className="mt-3 text-[15.5px] leading-[1.58] font-medium tracking-[-0.01em] text-slate-800 landing-dark:text-white/95">
                          {card.quote}
                        </p>
                      </div>
                      <div className="relative z-10 mt-6 flex items-center justify-between gap-2 border-t border-slate-200/75 pt-4 landing-dark:border-white/12">
                        <span className="text-xs font-medium text-slate-600 landing-dark:text-zinc-300">
                          {card.author}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider backdrop-blur-md ${card.tagCls}`}
                        >
                          {card.brand}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${card.tagCls}`}
                        >
                          {card.tag}
                        </span>
                        <span className="font-mono text-[10.5px] font-bold tracking-wider text-slate-500 landing-dark:text-zinc-400">
                          {card.brand}
                        </span>
                      </div>
                      <div className="relative z-10 mt-10">
                        <p className="font-display text-5xl font-bold tracking-tight text-[#0F172A] tabular-nums landing-dark:text-white">
                          {card.metric}
                        </p>
                        <p className="mt-2 text-[14.5px] leading-snug font-medium text-slate-600 landing-dark:text-sky-100/80">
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
                        ? 'w-7 bg-[#111318] landing-dark:bg-sky-300'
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
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-sky-200/70 bg-white/75 text-slate-700 shadow-[0_8px_24px_rgba(37,99,235,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:border-sky-300 hover:text-[#111318] active:scale-90 landing-dark:border-white/12 landing-dark:bg-white/[0.06] landing-dark:text-zinc-200 landing-dark:hover:border-sky-300/40 landing-dark:hover:text-white"
              >
                ←
              </button>
              <button
                type="button"
                onClick={handleNextCarousel}
                aria-label="Siguiente caso de éxito"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-sky-200/70 bg-white/75 text-slate-700 shadow-[0_8px_24px_rgba(37,99,235,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:border-sky-300 hover:text-[#111318] active:scale-90 landing-dark:border-white/12 landing-dark:bg-white/[0.06] landing-dark:text-zinc-200 landing-dark:hover:border-sky-300/40 landing-dark:hover:text-white"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth compact divider between Testimonials and Pricing */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-white via-zinc-50/70 to-white transition-colors duration-300 sm:h-12 landing-dark:from-[#090A0F] landing-dark:via-[#07070A] landing-dark:to-[#050507]"
      />

      {/* 7. Pricing / Planes Section — Frosted Glass Cards over Giant "Precios" Typography */}
      <section
        id="planes"
        className="relative overflow-hidden bg-white py-20 text-[#111318] transition-colors duration-300 sm:py-28 landing-dark:bg-[#050507] landing-dark:text-zinc-100"
      >
        {/* Subtle interactive mouse-reactive ASCII background (adapts to light & dark theme) */}
        <InteractiveAsciiBackground contained adaptiveTheme />

        {/* Soft top & bottom edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 bg-gradient-to-b from-white via-white/80 to-transparent landing-dark:from-[#050507] landing-dark:via-[#050507]/80 landing-dark:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-white via-white/80 to-transparent landing-dark:from-[#050507] landing-dark:via-[#050507]/80 landing-dark:to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          {/* Minimal Floating Billing Switcher Pill (matching top capsule aesthetic) */}
          <div className="mb-4 flex justify-center sm:mb-6">
            <div className="inline-flex items-center rounded-full border border-zinc-200/80 bg-[#ECEEF2]/90 p-1.5 shadow-[0_10px_30px_rgba(17,19,24,0.06)] backdrop-blur-xl landing-dark:border-white/[0.12] landing-dark:bg-[#0b0b0e]/90 landing-dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                  billing === 'yearly'
                    ? 'bg-[#111318] text-white shadow-sm landing-dark:bg-white landing-dark:text-[#050507]'
                    : 'text-zinc-500 hover:text-[#111318] landing-dark:text-zinc-400 landing-dark:hover:text-white'
                }`}
              >
                <span>Anual</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    billing === 'yearly'
                      ? 'bg-white text-[#111318] landing-dark:bg-[#050507] landing-dark:text-white'
                      : 'bg-zinc-300/75 text-[#111318] landing-dark:bg-white/[0.08] landing-dark:text-zinc-200'
                  }`}
                >
                  -33%
                </span>
              </button>
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                  billing === 'monthly'
                    ? 'bg-[#111318] text-white shadow-sm landing-dark:bg-white landing-dark:text-[#050507]'
                    : 'text-zinc-500 hover:text-[#111318] landing-dark:text-zinc-400 landing-dark:hover:text-white'
                }`}
              >
                Mensual
              </button>
            </div>
          </div>

          {/* Giant Bold "Precios" Typography Positioned Higher Behind the Top Edge of the Frosted Glass Cards */}
          <div className="relative z-0 text-center select-none">
            <h2 className="font-display text-[clamp(4.75rem,16vw,14.5rem)] leading-[0.86] font-bold tracking-[-0.045em] text-[#111318] landing-dark:text-white">
              Precios
            </h2>
          </div>

          {/* 3 Translucent Frosted-Glass Pricing Cards Overlapping Only the Bottom Edge of "Precios" */}
          <div
            data-gsap="pricing-grid"
            className="relative z-10 -mt-4 grid grid-cols-1 gap-6 sm:-mt-6 lg:-mt-9 lg:grid-cols-3"
          >
            {PRICING_TIERS.map((tier, idx) => {
              const price = billing === 'yearly' ? tier.yearly : tier.monthly;
              return (
                <article
                  key={tier.name}
                  data-gsap="pricing-card"
                  className={`font-card group relative flex min-h-[530px] flex-col justify-between overflow-hidden rounded-[26px] border p-8 backdrop-blur-[30px] transition-all duration-300 hover:-translate-y-1.5 ${
                    tier.popular
                      ? 'border-zinc-900/15 bg-white/62 shadow-[0_24px_70px_rgba(17,19,24,0.12)] hover:border-zinc-900/28 landing-dark:border-white/[0.18] landing-dark:bg-[#0a0a0d]/52 landing-dark:shadow-[0_28px_85px_rgba(0,0,0,0.85)] landing-dark:hover:border-white/30'
                      : 'border-zinc-200/90 bg-white/68 shadow-[0_20px_55px_rgba(17,19,24,0.08)] hover:border-zinc-300 landing-dark:border-white/[0.11] landing-dark:bg-[#09090c]/58 landing-dark:shadow-[0_28px_85px_rgba(0,0,0,0.85)] landing-dark:hover:border-white/22'
                  }`}
                >
                  {/* Top subtle specular highlight rim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zinc-900/15 to-transparent landing-dark:via-white/30"
                  />

                  <div>
                    <p className="text-[13.5px] font-medium text-zinc-600 landing-dark:text-zinc-300">
                      {tier.name}
                    </p>

                    <div className="mt-5 flex items-baseline gap-1">
                      {price === 0 ? (
                        <span className="bg-gradient-to-r from-[#111318] via-[#111318] to-zinc-500 bg-clip-text font-display text-[44px] leading-none font-bold tracking-[-0.03em] text-transparent sm:text-[50px] landing-dark:from-white landing-dark:via-white landing-dark:to-zinc-500">
                          Gratis
                        </span>
                      ) : (
                        <>
                          <AnimatedPriceValue value={price} delay={idx * 0.2} />
                          <span className="font-display text-[34px] leading-none font-medium tracking-[-0.02em] text-zinc-400 sm:text-[38px] landing-dark:text-zinc-500">
                            /m
                          </span>
                        </>
                      )}
                    </div>

                    {/* Full-bleed subtle horizontal divider */}
                    <div className="-mx-8 my-8 h-px bg-zinc-200/80 landing-dark:bg-white/[0.08]" />

                    <ul className="space-y-4.5 text-[13.5px] leading-snug text-zinc-600 landing-dark:text-zinc-400">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-3.5">
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100/90 text-[11px] font-semibold text-[#111318] landing-dark:border-white/[0.12] landing-dark:bg-white/[0.07] landing-dark:text-zinc-100"
                            aria-hidden="true"
                          >
                            ✓
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-10 pt-2">
                    <Link
                      to={ctaDestination}
                      className={`inline-flex h-12 w-full items-center justify-center rounded-full text-[13.5px] font-semibold transition-all duration-200 ${
                        tier.popular
                          ? 'bg-[#111318] text-white shadow-[0_10px_28px_rgba(17,19,24,0.2)] hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#050507] landing-dark:shadow-[0_10px_30px_rgba(255,255,255,0.18)] landing-dark:hover:bg-zinc-200'
                          : 'border border-zinc-300 bg-white/80 text-[#111318] hover:border-[#111318] hover:bg-[#111318] hover:text-white landing-dark:border-white/[0.12] landing-dark:bg-black/75 landing-dark:text-zinc-100 landing-dark:hover:border-white/30 landing-dark:hover:bg-white landing-dark:hover:text-[#050507]'
                      }`}
                    >
                      {tier.cta}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Smooth compact divider between Pricing and FAQ */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-white via-zinc-50/70 to-white transition-colors duration-300 sm:h-12 landing-dark:from-[#050507] landing-dark:via-[#07070A] landing-dark:to-[#090A0F]"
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
