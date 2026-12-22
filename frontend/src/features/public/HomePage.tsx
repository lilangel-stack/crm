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
      // 1. Top scroll progress bar
      gsap.to('[data-gsap="scroll-progress"]', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      });

      // 2. Hero staggered entrance
      gsap.from('[data-gsap="hero-stagger"]', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('[data-gsap="hero-usecase"]', {
        y: 18,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        stagger: 0.04,
        delay: 0.25,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      // 3. Hero floating 3D avatars: gentle ambient bob + scrubbed scroll parallax
      gsap.to('[data-gsap="hero-float-tr"]', {
        y: -12,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to('[data-gsap="hero-float-ml"]', {
        y: 10,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to('[data-gsap="hero-float-mr"]', {
        y: -10,
        duration: 3.0,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('[data-gsap="hero-float-tr"]', {
        x: 34,
        scrollTrigger: {
          trigger: '[data-gsap="hero-section"]',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
      gsap.to('[data-gsap="hero-float-ml"]', {
        x: -38,
        scrollTrigger: {
          trigger: '[data-gsap="hero-section"]',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
      gsap.to('[data-gsap="hero-float-mr"]', {
        x: 38,
        scrollTrigger: {
          trigger: '[data-gsap="hero-section"]',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      // Hero preview card rises subtly on scroll
      gsap.fromTo(
        '[data-gsap="hero-preview"]',
        { y: 24, scale: 0.97 },
        {
          y: -10,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-gsap="hero-preview"]',
            start: 'top 92%',
            end: 'top 25%',
            scrub: 0.6,
          },
        },
      );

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
            { y: 30, scale: 0.93 },
            { y: 0, scale: 1.03, duration: 0.85, ease: 'power2.out' },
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
          start: 'top top',
          end: '+=950',
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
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

      gsap.from('[data-gsap="testimonial-card"]', {
        y: 38,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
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

    const onLoad = (): void => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    ScrollTrigger.refresh();

    return () => {
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={pageRef} className="relative bg-white text-[#111318]">
      {/* Scroll progress indicator */}
      <div
        aria-hidden="true"
        data-gsap="scroll-progress"
        className="fixed top-[72px] right-0 left-0 z-40 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0085FF] via-[#00B8D9] to-[#00D2D2]"
      />

      {/* 1. Light Editorial Hero + Interactive Use-Case Grid + Trust Strip */}
      <LandingHeroSection isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />

      {/* 2. "Menos administración. Más ingresos." — Vibrant Stacked Color Banners */}
      <section id="beneficios" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="reveal-up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <h2 className="font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-[#111318] sm:text-5xl">
              Menos administración. Más ingresos.
            </h2>
            <Link
              to={ctaDestination}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111318] px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-10 space-y-6">
            {/* Banner 1: Deep Cobalt Blue (#0044B8) */}
            <div
              data-gsap="feature-banner"
              className="grid items-center gap-8 overflow-hidden rounded-[28px] bg-[#0044B8] p-7 text-white sm:p-10 lg:grid-cols-12 lg:p-14"
            >
              <div className="space-y-5 lg:col-span-5">
                <span className="inline-flex rounded-lg bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                  Más oportunidades
                </span>
                <h3 className="font-display text-3xl leading-[1.06] font-medium tracking-[-0.03em] sm:text-5xl">
                  Un pipeline que avanza sin fricción
                </h3>
                <p className="text-sm leading-relaxed text-blue-100 sm:text-base">
                  Califica prospectos, asigna ejecutivos y mueve oportunidades desde el primer
                  contacto hasta el cierre con visibilidad total en cada etapa.
                </p>
              </div>

              <div
                data-gsap="banner-visual"
                className="rounded-2xl bg-white/12 p-4 backdrop-blur-md sm:p-6 lg:col-span-7"
              >
                <div className="rounded-2xl bg-white p-5 text-[#111318] shadow-xl">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-sm bg-[#00D2D2]" />
                      <span className="text-sm font-semibold">Nuevas oportunidades</span>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      +18.4% este mes
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      {
                        task: 'Calificar cuenta Grupo Aurum Fintech',
                        badge: 'Completado',
                        badgeCls: 'bg-emerald-100 text-emerald-700',
                      },
                      {
                        task: 'Enviar propuesta a Meridiano Cloud',
                        badge: 'Completado',
                        badgeCls: 'bg-emerald-100 text-emerald-700',
                      },
                      {
                        task: 'Priorizar oportunidades por cierre Q1',
                        badge: 'En progreso',
                        badgeCls: 'bg-[#FFD100] text-[#111318]',
                      },
                    ].map((row) => (
                      <div
                        key={row.task}
                        className="flex items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-medium text-zinc-800">{row.task}</span>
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
            </div>

            {/* Banner 2: Vibrant Sky Blue (#1685FF) */}
            <div
              data-gsap="feature-banner"
              className="grid items-center gap-8 overflow-hidden rounded-[28px] bg-[#1685FF] p-7 text-white sm:p-10 lg:grid-cols-12 lg:p-14"
            >
              <div className="space-y-5 lg:col-span-5">
                <span className="inline-flex rounded-lg bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                  Sin fricción
                </span>
                <h3 className="font-display text-3xl leading-[1.06] font-medium tracking-[-0.03em] sm:text-5xl">
                  Datos del CRM siempre confiables
                </h3>
                <p className="text-sm leading-relaxed text-sky-50 sm:text-base">
                  Cada cliente, tarea, nota y cambio de permiso queda sincronizado en servidor con
                  aislamiento por perfil y reportes ejecutivos en tiempo real.
                </p>
              </div>

              <div
                data-gsap="banner-visual"
                className="rounded-2xl bg-white/15 p-4 backdrop-blur-md sm:p-6 lg:col-span-7"
              >
                <div className="grid gap-4 rounded-2xl bg-white p-5 text-[#111318] shadow-xl sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-4">
                    <p className="text-[11px] font-medium text-zinc-500">Ingresos Q1 a la fecha</p>
                    <p className="mt-1 font-display text-3xl font-semibold tracking-tight tabular-nums">
                      $128,450
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-200">
                      <div className="h-full w-4/5 rounded-full bg-[#00B8D9]" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-4">
                    <p className="text-[11px] font-medium text-zinc-500">Estado de seguridad</p>
                    <p className="mt-1 text-lg font-semibold text-[#111318]">RBAC + Auditoría</p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Control de acceso verificado
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Banner 3: Vivid Canary Yellow (#FFD100) */}
            <div
              data-gsap="feature-banner"
              className="grid items-center gap-8 overflow-hidden rounded-[28px] bg-[#FFD100] p-7 text-[#111318] sm:p-10 lg:grid-cols-12 lg:p-14"
            >
              <div className="space-y-5 lg:col-span-5">
                <span className="inline-flex rounded-lg bg-black/10 px-3 py-1 text-xs font-semibold text-[#111318]">
                  Pronóstico claro
                </span>
                <h3 className="font-display text-3xl leading-[1.06] font-medium tracking-[-0.03em] sm:text-5xl">
                  Distribución del pipeline en un vistazo
                </h3>
                <p className="text-sm leading-relaxed text-zinc-800 sm:text-base">
                  Identifica cuellos de botella por etapa comercial y proyecta ingresos mensuales con
                  métricas transparentes para todo el equipo.
                </p>
              </div>

              <div
                data-gsap="banner-visual"
                className="rounded-2xl bg-black/5 p-4 sm:p-6 lg:col-span-7"
              >
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <p className="text-sm font-semibold text-[#111318]">Distribución del pipeline</p>
                  <div
                    data-gsap="pipeline-bar"
                    className="mt-4 flex h-11 w-full gap-1.5 overflow-hidden rounded-xl"
                  >
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[11%] rounded-l-lg bg-[#64748B]"
                      title="Descubrimiento 11%"
                    />
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[30%] bg-[#5B9BD5]"
                      title="Propuesta 30%"
                    />
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[36%] bg-[#34D399]"
                      title="Negociación 36%"
                    />
                    <div
                      data-gsap="pipeline-segment"
                      className="w-[23%] rounded-r-lg bg-[#10B981]"
                      title="Cierre 23%"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-zinc-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#64748B]" />
                      Descubrimiento 11%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#5B9BD5]" />
                      Propuesta 30%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
                      Negociación 36%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                      Cierre 23%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Role Portals Showcase ("Conoce los portales por rol") — 3D Character Cards */}
      <section id="portales" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="reveal-up"
            className="flex flex-wrap items-end justify-between gap-6"
          >
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-[#111318] sm:text-5xl">
                Conoce los portales, el motor de tu operación
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                Integrados desde el primer día en CRM Ventas. Cada perfil accede únicamente a lo que
                necesita, con separación estricta validada en el backend.
              </p>
            </div>
            <Link
              to={ctaDestination}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111318] px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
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
                className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_55px_rgba(17,19,24,0.1)]"
              >
                <div className="relative h-64 overflow-hidden bg-gradient-to-b from-[#85DBFF] to-[#D4F4FF]">
                  <img
                    src={portal.image}
                    alt={`Especialista del portal ${portal.role}`}
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span
                    className={`absolute top-4 left-4 rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm ${portal.badgeColor}`}
                  >
                    {portal.id}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-xl font-semibold text-[#111318]">{portal.role}</h3>
                    <p className="mt-1 text-xs font-medium text-[#0073EA]">{portal.subtitle}</p>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                      {portal.description}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-zinc-100 pt-4">
                    <Link
                      to={portal.to}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111318] transition-colors hover:text-[#0073EA]"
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

      {/* 4. Dramatic Dark Contrast Band — "Trabaja en contexto" Silhouette-to-Reveal Choreography */}
      <section
        id="contexto"
        data-gsap="context-band"
        className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#050507] pt-24 pb-0 text-white"
      >
        {/* Dynamic Ambient Spotlight behind character */}
        <div
          aria-hidden="true"
          data-gsap="context-aura"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_44%_46%_at_50%_72%,rgba(0,210,210,0.22),rgba(0,115,234,0.08)_45%,transparent_72%)]"
        />

        <div className="relative mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between px-4 sm:px-6 lg:px-8">
          <div data-gsap="reveal-up" className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl leading-[1.06] font-medium tracking-[-0.03em] text-white sm:text-6xl">
              Trabaja en contexto
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              CRM Ventas centraliza tus datos comerciales, tareas y auditoría para que cada equipo
              tome decisiones con confianza y precisión.
            </p>
            <div className="mt-7">
              <Link
                to={ctaDestination}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-7 text-sm font-medium text-[#111318] transition-all hover:scale-[1.02] hover:bg-zinc-200"
              >
                {isAuthenticated ? 'Ir al Dashboard' : 'Empezar ahora'}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* 3-Column Interactive Scroll Stage: 2 Left Cards | Center Silhouette-to-Color 3D Agent | 2 Right Cards */}
          <div className="mt-8 grid items-end gap-6 lg:grid-cols-12">
            {/* Left Floating Cards Column */}
            <div className="space-y-4 pb-8 lg:col-span-3 lg:pb-16">
              <div
                data-gsap="context-card-tl"
                className="rounded-2xl border border-white/12 bg-white/[0.05] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-md"
              >
                <p className="text-center text-xs font-medium text-zinc-200">Módulos integrados</p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  {[
                    { label: 'CLI', bg: 'bg-[#00D2D2] text-[#111318]' },
                    { label: 'VTA', bg: 'bg-[#0073EA] text-white' },
                    { label: 'TSK', bg: 'bg-[#FFD100] text-[#111318]' },
                    { label: '+11', bg: 'bg-white text-[#111318]' },
                  ].map((badge) => (
                    <span
                      key={badge.label}
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-bold shadow-lg ${badge.bg}`}
                    >
                      {badge.label}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-center text-[11px] text-zinc-400">
                  Clientes, Ventas, Tareas y Auditoría
                </p>
              </div>

              <div
                data-gsap="context-card-bl"
                className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-md"
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-zinc-300">
                  <span>Flujo en tiempo real</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Activo
                  </span>
                </div>
                <div className="mt-3 space-y-2 text-[11px]">
                  {[
                    { label: 'Lead calificado automáticamente', dot: 'bg-[#00D2D2]' },
                    { label: 'Cartera asignada por rol', dot: 'bg-[#0073EA]' },
                    { label: 'Auditoría inmutable guardada', dot: 'bg-emerald-400' },
                  ].map((step) => (
                    <div
                      key={step.label}
                      className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-2 text-zinc-200"
                    >
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${step.dot}`} />
                      <span className="truncate">{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Center Transparent 3D Character: Glowing Silhouette Base + Full-Color Scroll Reveal */}
            <div className="flex justify-center lg:col-span-6">
              <div
                data-gsap="context-character-stage"
                className="relative w-full max-w-[460px] select-none"
              >
                {/* Layer 1: Pure Glowing Cyan-Rimmed Dark Silhouette (visible from the start) */}
                <img
                  src="/landing/context-agent.png"
                  alt=""
                  aria-hidden="true"
                  data-gsap="context-silhouette"
                  className="block w-full object-contain [filter:brightness(0)_drop-shadow(0_0_2px_rgba(0,210,210,0.9))_drop-shadow(0_0_22px_rgba(0,210,210,0.35))]"
                />
                {/* Layer 2: Full-Color Transparent PNG Revealed Progressively on Scroll */}
                <img
                  src="/landing/context-agent.png"
                  alt="Especialista CRM operando en contexto"
                  data-gsap="context-reveal-img"
                  className="absolute inset-0 h-full w-full object-contain [filter:drop-shadow(0_24px_45px_rgba(0,0,0,0.75))]"
                />
              </div>
            </div>

            {/* Right Floating Cards Column */}
            <div className="space-y-4 pb-8 lg:col-span-3 lg:pb-16">
              <div
                data-gsap="context-card-tr"
                className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-md"
              >
                <p className="text-center text-[11px] font-medium text-zinc-400">
                  Rendimiento comercial
                </p>
                <div className="mt-3 rounded-xl bg-white p-4 text-[#111318]">
                  <p className="text-[11px] font-medium text-zinc-500">Tasa de conversión</p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <div>
                      <p className="font-display text-2xl font-bold tabular-nums">35%</p>
                      <p className="text-[10px] text-zinc-400">563 cuentas</p>
                    </div>
                    <svg viewBox="0 0 110 48" className="h-10 w-24" aria-hidden="true">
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
                className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-md"
              >
                <p className="text-center text-[11px] font-medium text-zinc-400">
                  Reportes ejecutivos
                </p>
                <div className="mt-3 rounded-xl bg-white p-4 text-[#111318]">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="font-display text-lg font-bold tabular-nums">$54K</p>
                      <p className="text-[10px] text-zinc-500">Ganado</p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold tabular-nums">$128.4K</p>
                      <p className="text-[10px] text-zinc-500">Meta Q1</p>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-200">
                    <div className="h-full w-3/4 rounded-full bg-[#0073EA]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5, 6, 7, 8: Workflow Tabs, Testimonials Carousel, Pricing & FAQ */}
      <LandingWorkflowAndPricing isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />

      {/* Subtle live status indicator only when backend health is confirmed OK */}
      {health?.status === 'ok' && (
        <div className="border-t border-zinc-100 bg-white py-3 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Sistema en línea
          </span>
        </div>
      )}
    </div>
  );
}
