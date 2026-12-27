import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../../app/providers/auth.context';
import { useAuth } from '../../app/providers/useAuth';
import { useHealthStatus } from '../../hooks/useHealthStatus';
import { LandingHeroSection } from './LandingHeroSection';
import { LandingWorkflowAndPricing } from './LandingWorkflowAndPricing';

gsap.registerPlugin(ScrollTrigger);

const ROLE_PORTAL_CARDS = [
  {
    id: 'ADMIN',
    role: 'Administrador',
    subtitle: 'Gobierno global y auditoría',
    description:
      'Control total sobre usuarios, empleados, clientes, matriz de roles y permisos, reportes ejecutivos y registro de auditoría.',
    image: '/landing/portal-admin.jpg',
    badgeColor: 'bg-[#0044B8] text-white',
    to: '/admin',
  },
  {
    id: 'EMPLOYEE',
    role: 'Empleado Comercial',
    subtitle: 'Cartera aislada y cierres',
    description:
      'Espacio operativo enfocado en tus clientes asignados, pipeline de oportunidades por etapa, tareas diarias y seguimiento.',
    image: '/landing/portal-employee.jpg',
    badgeColor: 'bg-[#0085FF] text-white',
    to: '/employee',
  },
  {
    id: 'CLIENT',
    role: 'Portal de Cliente',
    subtitle: 'Autoservicio seguro',
    description:
      'Acceso privado a la información de tu cuenta, ejecutivo asignado y actividades compartidas con protección anti-IDOR.',
    image: '/landing/portal-client.jpg',
    badgeColor: 'bg-[#0F766E] text-white',
    to: '/client',
  },
];

export function HomePage() {
  const { data: health } = useHealthStatus();
  const { user, isAuthenticated } = useAuth();
  const dashboardPath = user ? getDefaultRouteForRoles(user.roles) : '/login';
  const ctaDestination = isAuthenticated ? dashboardPath : '/register';
  const pageRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero staggered entrance (left editorial column)
      gsap.from('[data-gsap="hero-stagger"]', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // 2. Hero layered 3D visual entrance (dashboard, assistant card, phone, bottom bar)
      gsap.from('[data-gsap="hero-ribbon"]', {
        scale: 0.92,
        opacity: 0,
        duration: 1.0,
        ease: 'power2.out',
        clearProps: 'opacity',
      });

      gsap.from('[data-gsap="hero-dashboard"]', {
        y: 34,
        opacity: 0,
        duration: 0.85,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'opacity',
      });

      gsap.from('[data-gsap="hero-assistant-card"]', {
        y: 26,
        x: -18,
        opacity: 0,
        duration: 0.75,
        delay: 0.28,
        ease: 'power3.out',
        clearProps: 'opacity,x',
        onComplete: () => {
          gsap.to('[data-gsap="hero-assistant-card"]', {
            y: 7,
            duration: 3.0,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        },
      });

      gsap.from('[data-gsap="hero-phone"]', {
        y: 34,
        x: 20,
        opacity: 0,
        duration: 0.82,
        delay: 0.24,
        ease: 'power3.out',
        clearProps: 'opacity,x',
        onComplete: () => {
          gsap.to('[data-gsap="hero-phone"]', {
            y: -8,
            duration: 3.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        },
      });

      gsap.from('[data-gsap="hero-float-note"]', {
        opacity: 0,
        y: 12,
        duration: 0.65,
        delay: 0.45,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'opacity',
      });

      gsap.from('[data-gsap="hero-bar"]', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        delay: 0.34,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // 4. Vibrant stacked feature banners + inner UI parallax
      gsap.utils.toArray<HTMLElement>('[data-gsap="feature-banner"]').forEach((banner) => {
        gsap.from(banner, {
          y: 56,
          opacity: 0,
          scale: 0.97,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: banner,
            start: 'top 95%',
            fastScrollEnd: true,
            once: true,
          },
        });

        const innerVisual = banner.querySelector('[data-gsap="banner-visual"]');
        if (innerVisual) {
          gsap.fromTo(
            innerVisual,
            { y: 24 },
            {
              y: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: banner,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7,
              },
            },
          );
        }
      });

      // Pipeline distribution bar fill animation
      gsap.from('[data-gsap="pipeline-segment"]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '[data-gsap="pipeline-bar"]',
          start: 'top 95%',
          fastScrollEnd: true,
          once: true,
        },
      });

      // 5. Role portal cards stagger
      gsap.from('[data-gsap="portal-card"]', {
        y: 44,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-gsap="portals-grid"]',
          start: 'top 95%',
          fastScrollEnd: true,
          once: true,
        },
      });

      // 6. Dark "Trabaja en contexto" band — Silhouette -> Full Reveal + Surrounding Cards on Scroll
      const mm = gsap.matchMedia();

      const buildContextTimeline = (scrollTriggerConfig: ScrollTrigger.Vars): void => {
        const tl = gsap.timeline({ scrollTrigger: scrollTriggerConfig });

        // Start state: glowing silhouette only, color image clipped away, surrounding cards hidden
        tl.fromTo(
          '[data-gsap="context-aura"]',
          { scale: 0.65, opacity: 0.25 },
          { scale: 1.15, opacity: 0.95, duration: 0.7, ease: 'power2.out' },
          0,
        )
          .fromTo(
            '[data-gsap="context-character-stage"]',
            { y: 24, scale: 0.93, transformOrigin: 'bottom center' },
            { y: 0, scale: 1, duration: 0.85, ease: 'power2.out' },
            0,
          )
          .fromTo(
            '[data-gsap="context-reveal-img"]',
            { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.15 },
            { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.65, ease: 'power2.inOut' },
            0.08,
          )
          .fromTo(
            '[data-gsap="context-silhouette"]',
            { opacity: 1 },
            { opacity: 0.2, duration: 0.5, ease: 'power2.out' },
            0.55,
          )
          .fromTo(
            '[data-gsap="context-card-tl"]',
            { x: 90, y: 45, scale: 0.8, opacity: 0 },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.32,
          )
          .fromTo(
            '[data-gsap="context-card-tr"]',
            { x: -90, y: 45, scale: 0.8, opacity: 0 },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.38,
          )
          .fromTo(
            '[data-gsap="context-card-bl"]',
            { x: 85, y: 35, scale: 0.8, opacity: 0 },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.52,
          )
          .fromTo(
            '[data-gsap="context-card-br"]',
            { x: -85, y: 35, scale: 0.8, opacity: 0 },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' },
            0.58,
          );
      };

      mm.add('(min-width: 1024px)', () => {
        buildContextTimeline({
          trigger: '[data-gsap="context-band"]',
          start: 'top 72px',
          end: '+=950',
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          refreshPriority: 2,
        });
      });

      mm.add('(max-width: 1023px)', () => {
        buildContextTimeline({
          trigger: '[data-gsap="context-band"]',
          start: 'top 72%',
          end: 'bottom 85%',
          scrub: 0.8,
        });
      });

      // 7. Generic scroll reveal sections & staggered grids
      gsap.utils.toArray<HTMLElement>('[data-gsap="reveal-up"]').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            fastScrollEnd: true,
            once: true,
          },
        });
      });

      gsap.from('[data-gsap="testimonials-grid"]', {
        y: 34,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-gsap="testimonials-grid"]',
          start: 'top 95%',
          fastScrollEnd: true,
          once: true,
        },
      });

      gsap.from('[data-gsap="pricing-card"]', {
        y: 42,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-gsap="pricing-grid"]',
          start: 'top 95%',
          fastScrollEnd: true,
          once: true,
        },
      });
    }, root);

    const onLoad = (): void => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', onLoad);
    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={pageRef}
      className="relative bg-white text-[#111318] transition-colors duration-300 landing-dark:bg-[#090A0F] landing-dark:text-zinc-100"
    >
      {/* 1. Light/Dark Editorial Hero + Interactive Use-Case Grid + Trust Strip */}
      <LandingHeroSection isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />

      {/* Soft ambient divider between Hero and Benefits */}
      <div
        aria-hidden="true"
        className="h-14 bg-gradient-to-b from-[#F5F7FD] via-[#F9FAFE] to-white transition-colors duration-300 landing-dark:bg-[#090A0F] landing-dark:bg-none"
      />

      {/* 2. "Menos administración. Más ingresos." — Glacial Glass Bento Cards */}
      <section
        id="beneficios"
        className="relative overflow-hidden bg-white py-16 transition-colors duration-300 sm:py-24 landing-dark:bg-[#090A0F]"
      >
        {/* Soft glacial ambient light behind frosted glass bento grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)]"
        >
          <div className="absolute top-12 left-1/4 h-[420px] w-[540px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.16),transparent_70%)] blur-3xl landing-dark:bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.14),transparent_70%)]" />
          <div className="absolute right-1/5 bottom-8 h-[380px] w-[500px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.14),transparent_70%)] blur-3xl landing-dark:bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.14),transparent_70%)]" />
        </div>

        <div className="relative mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="reveal-up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <h2 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl landing-dark:text-white">
              Menos administración. Más ingresos.
            </h2>
            <Link
              to={ctaDestination}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111318] px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-zinc-200"
            >
              {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Bento Card 1 (Full Width Top Row): Glacial Sapphire Glass */}
            <article
              data-gsap="feature-banner"
              className="relative grid items-center gap-8 overflow-hidden rounded-[28px] border border-sky-200/75 bg-gradient-to-br from-white/82 via-[#EDF5FF]/72 to-[#DFEEFF]/62 p-7 text-[#111318] shadow-[0_24px_68px_rgba(37,99,235,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-10 lg:col-span-12 lg:grid-cols-12 lg:p-12 landing-dark:border-white/[0.12] landing-dark:from-[#16233E]/65 landing-dark:via-[#0F182D]/58 landing-dark:to-[#0A1020]/70 landing-dark:text-white landing-dark:shadow-[0_28px_85px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              {/* Glacial glass frost sheen & internal refraction orb */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent landing-dark:via-sky-200/40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.22),transparent_70%)] blur-2xl landing-dark:bg-[radial-gradient(circle,rgba(56,189,248,0.24),transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -bottom-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.18),transparent_70%)] blur-3xl landing-dark:bg-[radial-gradient(circle,rgba(37,99,235,0.26),transparent_70%)]"
              />

              <div className="relative z-10 space-y-4 lg:col-span-5">
                <span className="inline-flex rounded-full border border-sky-300/60 bg-white/65 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-[#0369A1] uppercase backdrop-blur-md landing-dark:border-sky-300/20 landing-dark:bg-sky-400/12 landing-dark:text-sky-200">
                  Más oportunidades
                </span>
                <h3 className="font-display text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-[#0F172A] sm:text-5xl landing-dark:text-white">
                  Un pipeline que avanza sin fricción
                </h3>
                <p className="font-card text-sm leading-relaxed text-slate-600 sm:text-base landing-dark:text-sky-100/75">
                  Califica prospectos, asigna ejecutivos y mueve oportunidades desde el primer
                  contacto hasta el cierre con visibilidad total en cada etapa.
                </p>
              </div>

              <div
                data-gsap="banner-visual"
                className="relative z-10 rounded-2xl border border-white/80 bg-white/40 p-3.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-xl sm:p-5 lg:col-span-7 landing-dark:border-white/[0.10] landing-dark:bg-white/[0.04] landing-dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
              >
                <div className="font-card rounded-2xl border border-white/90 bg-white/75 p-5 text-[#111318] shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur-2xl landing-dark:border-white/[0.10] landing-dark:bg-[#0D1528]/72 landing-dark:text-white landing-dark:shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 landing-dark:border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-sm bg-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.65)]" />
                      <span className="text-sm font-semibold">Nuevas oportunidades</span>
                    </div>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 landing-dark:text-emerald-300">
                      +18.4% este mes
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      {
                        task: 'Calificar cuenta Grupo Aurum Fintech',
                        badge: 'Completado',
                        badgeCls:
                          'border border-emerald-400/30 bg-emerald-500/12 text-emerald-700 landing-dark:text-emerald-300',
                      },
                      {
                        task: 'Enviar propuesta a Meridiano Cloud',
                        badge: 'Completado',
                        badgeCls:
                          'border border-emerald-400/30 bg-emerald-500/12 text-emerald-700 landing-dark:text-emerald-300',
                      },
                      {
                        task: 'Priorizar oportunidades por cierre Q1',
                        badge: 'En progreso',
                        badgeCls:
                          'border border-sky-400/35 bg-sky-500/14 text-sky-800 landing-dark:text-sky-200',
                      },
                    ].map((row) => (
                      <div
                        key={row.task}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/85 bg-white/65 px-3.5 py-2.5 text-xs backdrop-blur-md landing-dark:border-white/[0.08] landing-dark:bg-white/[0.045]"
                      >
                        <span className="font-medium text-slate-800 landing-dark:text-zinc-100">
                          {row.task}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${row.badgeCls}`}
                        >
                          {row.badge}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>

            {/* Bento Card 2 (Bottom Left): Glacial Ice-Cyan Glass */}
            <article
              data-gsap="feature-banner"
              className="relative flex flex-col justify-between gap-8 overflow-hidden rounded-[28px] border border-cyan-200/75 bg-gradient-to-br from-white/82 via-[#ECFAFF]/72 to-[#E0F2FE]/62 p-7 text-[#111318] shadow-[0_24px_68px_rgba(14,165,233,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-9 lg:col-span-6 landing-dark:border-white/[0.12] landing-dark:from-[#10263D]/62 landing-dark:via-[#0D1A2E]/58 landing-dark:to-[#0A1120]/70 landing-dark:text-white landing-dark:shadow-[0_28px_85px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent landing-dark:via-cyan-200/40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.24),transparent_70%)] blur-2xl landing-dark:bg-[radial-gradient(circle,rgba(34,211,238,0.24),transparent_70%)]"
              />

              <div className="relative z-10 space-y-4">
                <span className="inline-flex rounded-full border border-cyan-300/60 bg-white/65 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-cyan-800 uppercase backdrop-blur-md landing-dark:border-cyan-300/20 landing-dark:bg-cyan-400/12 landing-dark:text-cyan-200">
                  Sin fricción
                </span>
                <h3 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#0F172A] sm:text-4xl landing-dark:text-white">
                  Datos del CRM siempre confiables
                </h3>
                <p className="font-card text-sm leading-relaxed text-slate-600 sm:text-[15px] landing-dark:text-sky-100/75">
                  Cada cliente, tarea, nota y cambio de permiso queda sincronizado en servidor con
                  aislamiento por perfil y reportes ejecutivos en tiempo real.
                </p>
              </div>

              <div className="relative z-10 rounded-2xl border border-white/80 bg-white/40 p-3.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-xl landing-dark:border-white/[0.10] landing-dark:bg-white/[0.04] landing-dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                <div className="font-card grid gap-3.5 rounded-2xl border border-white/90 bg-white/75 p-5 text-[#111318] shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur-2xl sm:grid-cols-2 landing-dark:border-white/[0.10] landing-dark:bg-[#0D1528]/72 landing-dark:text-white landing-dark:shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                  <div className="rounded-xl border border-white/85 bg-white/65 p-4 backdrop-blur-md landing-dark:border-white/[0.08] landing-dark:bg-white/[0.045]">
                    <p className="text-[11px] font-medium text-slate-500 landing-dark:text-zinc-400">
                      Ingresos Q1 a la fecha
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums text-[#0F172A] landing-dark:text-white">
                      $128,450
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200/80 landing-dark:bg-white/10">
                      <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#2563EB]" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/85 bg-white/65 p-4 backdrop-blur-md landing-dark:border-white/[0.08] landing-dark:bg-white/[0.045]">
                    <p className="text-[11px] font-medium text-slate-500 landing-dark:text-zinc-400">
                      Estado de seguridad
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[#0F172A] landing-dark:text-white">
                      RBAC + Auditoría
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 landing-dark:text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.75)]" />
                      Acceso verificado
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Bento Card 3 (Bottom Right): Glacial Frost-Indigo & Mint Glass */}
            <article
              data-gsap="feature-banner"
              className="relative flex flex-col justify-between gap-8 overflow-hidden rounded-[28px] border border-indigo-200/75 bg-gradient-to-br from-white/82 via-[#F0F5FF]/72 to-[#E8F4FD]/62 p-7 text-[#111318] shadow-[0_24px_68px_rgba(99,102,241,0.10),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-9 lg:col-span-6 landing-dark:border-white/[0.12] landing-dark:from-[#192040]/62 landing-dark:via-[#111830]/58 landing-dark:to-[#0A1120]/70 landing-dark:text-white landing-dark:shadow-[0_28px_85px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent landing-dark:via-indigo-200/40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-14 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.20),rgba(99,102,241,0.12)_55%,transparent_72%)] blur-2xl landing-dark:bg-[radial-gradient(circle,rgba(52,211,153,0.20),rgba(99,102,241,0.18)_55%,transparent_72%)]"
              />

              <div className="relative z-10 space-y-4">
                <span className="inline-flex rounded-full border border-indigo-300/60 bg-white/65 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-indigo-800 uppercase backdrop-blur-md landing-dark:border-indigo-300/20 landing-dark:bg-indigo-400/12 landing-dark:text-indigo-200">
                  Pronóstico claro
                </span>
                <h3 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#0F172A] sm:text-4xl landing-dark:text-white">
                  Distribución del pipeline en un vistazo
                </h3>
                <p className="font-card text-sm leading-relaxed text-slate-600 sm:text-[15px] landing-dark:text-sky-100/75">
                  Identifica cuellos de botella por etapa comercial y proyecta ingresos mensuales con
                  métricas transparentes para todo el equipo.
                </p>
              </div>

              <div className="relative z-10 rounded-2xl border border-white/80 bg-white/40 p-3.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-xl landing-dark:border-white/[0.10] landing-dark:bg-white/[0.04] landing-dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                <div className="font-card rounded-2xl border border-white/90 bg-white/75 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur-2xl landing-dark:border-white/[0.10] landing-dark:bg-[#0D1528]/72 landing-dark:shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                  <p className="text-sm font-semibold text-[#0F172A] landing-dark:text-white">
                    Distribución del pipeline
                  </p>
                  <div
                    data-gsap="pipeline-bar"
                    className="mt-4 flex h-11 w-full gap-1.5 overflow-hidden rounded-xl"
                  >
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[11%] rounded-l-lg bg-slate-400/80 backdrop-blur-sm landing-dark:bg-slate-400/65"
                      title="Descubrimiento 11%"
                    />
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[30%] bg-sky-400/85 backdrop-blur-sm"
                      title="Propuesta 30%"
                    />
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[36%] bg-cyan-400/85 backdrop-blur-sm"
                      title="Negociación 36%"
                    />
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[23%] rounded-r-lg bg-emerald-400/90 backdrop-blur-sm"
                      title="Cierre 23%"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 landing-dark:text-zinc-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                      Descubrimiento 11%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                      Propuesta 30%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                      Negociación 36%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      Cierre 23%
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Soft ambient divider between Benefits and Portals */}
      <div
        aria-hidden="true"
        className="h-14 bg-gradient-to-b from-white via-zinc-50/70 to-white transition-colors duration-300 landing-dark:from-[#090A0F] landing-dark:via-white/[0.025] landing-dark:to-[#090A0F]"
      />

      {/* 3. Role Portals Showcase ("Conoce los portales por rol") — 3D Character Cards */}
      <section
        id="portales"
        className="bg-white py-16 transition-colors duration-300 sm:py-24 landing-dark:bg-[#090A0F]"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="reveal-up"
            className="flex flex-wrap items-end justify-between gap-6"
          >
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl landing-dark:text-white">
                Conoce los portales, el motor de tu operación
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base landing-dark:text-zinc-400">
                Integrados desde el primer día en CRM Ventas. Cada perfil accede únicamente a lo que
                necesita, con separación estricta validada en el backend.
              </p>
            </div>
            <Link
              to={ctaDestination}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111318] px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-zinc-200"
            >
              {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div
            data-gsap="portals-grid"
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {ROLE_PORTAL_CARDS.map((portal) => (
              <article
                key={portal.id}
                data-gsap="portal-card"
                tabIndex={0}
                className="group relative h-[430px] cursor-pointer overflow-hidden rounded-[28px] bg-gradient-to-b from-[#85DBFF] to-[#D4F4FF] shadow-[0_14px_40px_rgba(17,19,24,0.08)] transition-all duration-500 ease-out outline-none hover:-translate-y-1.5 hover:shadow-[0_28px_65px_rgba(17,19,24,0.16)] focus-visible:ring-2 focus-visible:ring-[#0073EA] landing-dark:ring-1 landing-dark:ring-white/10 landing-dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
              >
                {/* Full-bleed 3D character photo only at rest */}
                <img
                  src={portal.image}
                  alt={`Especialista del portal ${portal.role}`}
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-focus-within:scale-105 group-hover:scale-105"
                />

                {/* Subtle bottom dark gradient scrim on hover/focus for depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091526]/80 via-[#091526]/25 to-transparent opacity-0 transition-opacity duration-400 group-focus-within:opacity-100 group-hover:opacity-100"
                />

                {/* Hover-reveal sliding glass information card with upgraded typography UX */}
                <div className="font-card absolute inset-x-3 bottom-3 translate-y-[calc(100%+16px)] rounded-2xl border border-white/70 bg-white/95 p-5 opacity-0 shadow-[0_18px_45px_rgba(17,19,24,0.22)] backdrop-blur-md transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 landing-dark:border-white/15 landing-dark:bg-[#0E121D]/95">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase ${portal.badgeColor}`}
                    >
                      {portal.id}
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-tight text-[#0073EA] landing-dark:text-[#38BDF8]">
                      {portal.subtitle}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-[22px] leading-tight font-semibold tracking-[-0.025em] text-[#111318] landing-dark:text-white">
                    {portal.role}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] font-normal text-zinc-600 landing-dark:text-zinc-300">
                    {portal.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-200/80 pt-3.5 landing-dark:border-white/10">
                    <Link
                      to={portal.to}
                      className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0073EA] landing-dark:bg-white landing-dark:text-[#090A0F] landing-dark:hover:bg-[#00D2D2]"
                    >
                      Explorar {portal.role}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Smooth compact divider between Portals and Context section */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-white via-zinc-50/70 to-white transition-colors duration-300 sm:h-12 landing-dark:from-[#090A0F] landing-dark:via-[#07070A] landing-dark:to-[#050507]"
      />

      {/* 4. Interactive Context Band — "Trabaja en contexto" Silhouette-to-Reveal Choreography */}
      <section
        id="contexto"
        data-gsap="context-band"
        className="relative flex flex-col overflow-hidden bg-white pt-14 pb-0 text-[#111318] transition-colors duration-300 lg:h-[calc(100vh-72px)] lg:min-h-[620px] lg:pt-8 xl:pt-12 landing-dark:bg-[#050507] landing-dark:text-white"
      >
        {/* Dynamic Ambient Spotlight behind character */}
        <div
          aria-hidden="true"
          data-gsap="context-aura"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_48%_52%_at_50%_70%,rgba(17,19,24,0.08),rgba(17,19,24,0.025)_44%,transparent_74%)] landing-dark:bg-[radial-gradient(ellipse_48%_52%_at_50%_70%,rgba(255,255,255,0.16),rgba(255,255,255,0.05)_44%,transparent_74%)]"
        />

        <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[1480px] flex-1 flex-col px-4 sm:px-6 lg:px-10">
          {/* Header Block (fixed height, never overlapped by character stage) */}
          <div data-gsap="reveal-up" className="relative z-20 mx-auto max-w-2xl shrink-0 text-center">
            <h2 className="font-display text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-[#111318] sm:text-5xl xl:text-6xl landing-dark:text-white">
              Trabaja en contexto
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-[15px] landing-dark:text-zinc-400">
              CRM Ventas centraliza tus datos comerciales, tareas y auditoría para que cada equipo
              tome decisiones con confianza y precisión.
            </p>
            <div className="mt-5">
              <Link
                to={ctaDestination}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111318] px-6 text-sm font-medium text-white transition-all hover:scale-[1.02] hover:bg-zinc-800 xl:h-11 xl:px-7 landing-dark:bg-white landing-dark:text-[#111318] landing-dark:hover:bg-zinc-200"
              >
                {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* 3-Column Interactive Scroll Stage bounded strictly below CTA */}
          <div className="mt-5 grid min-h-0 flex-1 items-end gap-5 lg:mt-6 lg:grid-cols-[minmax(280px,350px)_minmax(0,1fr)_minmax(280px,350px)] lg:gap-6 xl:grid-cols-[minmax(320px,380px)_minmax(0,1fr)_minmax(320px,380px)]">
            {/* Left Floating Cards Column */}
            <div className="space-y-4 pb-8 lg:self-center lg:pb-4 xl:space-y-5">
              <div
                data-gsap="context-card-tl"
                className="rounded-3xl border border-zinc-200/80 bg-zinc-50/90 p-5 shadow-[0_18px_45px_rgba(17,19,24,0.07)] backdrop-blur-md xl:p-6 landing-dark:border-white/14 landing-dark:bg-white/[0.06] landing-dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              >
                <p className="text-center text-sm font-semibold text-[#111318] landing-dark:text-zinc-100">
                  Módulos integrados
                </p>
                <div className="mt-4 flex items-center justify-center gap-2.5 xl:mt-5 xl:gap-3">
                  {[
                    { label: 'CLI', bg: 'bg-[#00D2D2] text-[#111318]' },
                    { label: 'VTA', bg: 'bg-[#0073EA] text-white' },
                    { label: 'TSK', bg: 'bg-[#FFD100] text-[#111318]' },
                    {
                      label: '+11',
                      bg: 'bg-[#111318] text-white landing-dark:bg-white landing-dark:text-[#111318]',
                    },
                  ].map((badge) => (
                    <span
                      key={badge.label}
                      className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold shadow-lg xl:h-12 xl:w-12 ${badge.bg}`}
                    >
                      {badge.label}
                    </span>
                  ))}
                </div>
                <p className="mt-3.5 text-center text-xs text-zinc-500 landing-dark:text-zinc-400">
                  Clientes, Ventas, Tareas y Auditoría
                </p>
              </div>

              <div
                data-gsap="context-card-bl"
                className="rounded-3xl border border-zinc-200/80 bg-zinc-50/90 p-5 shadow-[0_18px_45px_rgba(17,19,24,0.07)] backdrop-blur-md xl:p-6 landing-dark:border-white/14 landing-dark:bg-white/[0.06] landing-dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#111318] landing-dark:text-zinc-200">
                  <span>Flujo en tiempo real</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-600 landing-dark:text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 landing-dark:bg-emerald-400" />
                    Activo
                  </span>
                </div>
                <div className="mt-3.5 space-y-2 text-xs">
                  {[
                    { label: 'Lead calificado automáticamente', dot: 'bg-[#00D2D2]' },
                    { label: 'Cartera asignada por rol', dot: 'bg-[#0073EA]' },
                    { label: 'Auditoría inmutable guardada', dot: 'bg-emerald-400' },
                  ].map((step) => (
                    <div
                      key={step.label}
                      className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-zinc-700 landing-dark:border-white/[0.08] landing-dark:bg-white/[0.04] landing-dark:text-zinc-200"
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${step.dot}`} />
                      <span className="truncate">{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Center Transparent 3D Character: strictly contained within remaining height below CTA */}
            <div className="flex h-full min-h-0 items-end justify-center overflow-hidden">
              <div
                data-gsap="context-character-stage"
                className="relative flex h-full max-h-full w-full items-end justify-center select-none [mask-image:linear-gradient(to_bottom,black_0%,black_74%,transparent_98%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_74%,transparent_98%)]"
              >
                {/* Layer 1: Dark Silhouette (soft shadow on white, white-rimmed glow on dark) */}
                <img
                  src="/landing/context-agent.png"
                  alt=""
                  aria-hidden="true"
                  data-gsap="context-silhouette"
                  className="block h-full max-h-full w-auto max-w-full object-contain object-bottom [filter:brightness(0)_drop-shadow(0_10px_24px_rgba(17,19,24,0.18))] landing-dark:[filter:brightness(0)_drop-shadow(0_0_2px_rgba(255,255,255,0.95))_drop-shadow(0_0_24px_rgba(255,255,255,0.34))]"
                />
                {/* Layer 2: Full-Color Transparent PNG Revealed Progressively on Scroll */}
                <img
                  src="/landing/context-agent.png"
                  alt="Especialista CRM operando en contexto"
                  data-gsap="context-reveal-img"
                  className="pointer-events-none absolute inset-0 mx-auto h-full max-h-full w-auto max-w-full object-contain object-bottom [filter:drop-shadow(0_18px_32px_rgba(17,19,24,0.16))] landing-dark:[filter:drop-shadow(0_24px_45px_rgba(0,0,0,0.75))]"
                />
              </div>
            </div>

            {/* Right Floating Cards Column */}
            <div className="space-y-4 pb-8 lg:self-center lg:pb-4 xl:space-y-5">
              <div
                data-gsap="context-card-tr"
                className="rounded-3xl border border-zinc-200/80 bg-zinc-50/90 p-4 shadow-[0_18px_45px_rgba(17,19,24,0.07)] backdrop-blur-md xl:p-5 landing-dark:border-white/14 landing-dark:bg-white/[0.06] landing-dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              >
                <p className="text-center text-xs font-semibold text-zinc-700 landing-dark:text-zinc-300">
                  Rendimiento comercial
                </p>
                <div className="mt-3 rounded-2xl border border-zinc-100 bg-white p-4 text-[#111318] shadow-xs xl:p-5 landing-dark:border-transparent landing-dark:shadow-none">
                  <p className="text-xs font-medium text-zinc-500">Tasa de conversión</p>
                  <div className="mt-1.5 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-3xl font-bold tabular-nums">35%</p>
                      <p className="mt-0.5 text-xs text-zinc-400">563 cuentas</p>
                    </div>
                    <svg viewBox="0 0 110 48" className="h-11 w-24 xl:h-12 xl:w-28" aria-hidden="true">
                      <defs>
                        <linearGradient id="dark-band-curve" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0073EA" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#0073EA" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 2 42 Q 28 36 48 26 T 108 8 L 108 46 L 2 46 Z"
                        fill="url(#dark-band-curve)"
                      />
                      <path
                        d="M 2 42 Q 28 36 48 26 T 108 8"
                        fill="none"
                        stroke="#0073EA"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div
                data-gsap="context-card-br"
                className="rounded-3xl border border-zinc-200/80 bg-zinc-50/90 p-4 shadow-[0_18px_45px_rgba(17,19,24,0.07)] backdrop-blur-md xl:p-5 landing-dark:border-white/14 landing-dark:bg-white/[0.06] landing-dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              >
                <p className="text-center text-xs font-semibold text-zinc-700 landing-dark:text-zinc-300">
                  Reportes ejecutivos
                </p>
                <div className="mt-3 rounded-2xl border border-zinc-100 bg-white p-4 text-[#111318] shadow-xs xl:p-5 landing-dark:border-transparent landing-dark:shadow-none">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="font-display text-2xl font-bold tabular-nums">$54K</p>
                      <p className="text-xs text-zinc-500">Ganado</p>
                    </div>
                    <div>
                      <p className="font-display text-2xl font-bold tabular-nums">$128.4K</p>
                      <p className="text-xs text-zinc-500">Meta Q1</p>
                    </div>
                  </div>
                  <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-zinc-200">
                    <div className="h-full w-3/4 rounded-full bg-[#0073EA]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Seamless bottom fade to eliminate any sharp bottom cut */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-white via-white/80 to-transparent landing-dark:from-[#050507] landing-dark:via-[#050507]/80 landing-dark:to-transparent"
        />
      </section>

      {/* Smooth compact divider between Context section and Workflow */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-white via-zinc-50/70 to-white transition-colors duration-300 sm:h-12 landing-dark:from-[#050507] landing-dark:via-[#07070A] landing-dark:to-[#090A0F]"
      />

      {/* 5, 6, 7, 8: Workflow Tabs, Testimonials Carousel, Pricing & FAQ */}
      <LandingWorkflowAndPricing isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />

      {/* Subtle live status indicator only when backend health is confirmed OK */}
      {health?.status === 'ok' && (
        <div className="border-t border-zinc-100 bg-white py-3 text-center transition-colors duration-300 landing-dark:border-white/10 landing-dark:bg-[#090A0F]">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 landing-dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Sistema en línea
          </span>
        </div>
      )}
    </div>
  );
}
