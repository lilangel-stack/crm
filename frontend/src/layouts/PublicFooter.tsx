import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

function FooterBrandBadgeIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0">
      <rect width="32" height="32" rx="8" fill="#00D2D2" />
      <path
        d="M9.5 20.5C9.5 16.5 12.2 12 16 12C19.8 12 22.5 16.5 22.5 20.5"
        stroke="#050507"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="11.5" cy="19.5" r="2.2" fill="#050507" />
      <circle cx="20.5" cy="19.5" r="2.2" fill="#050507" />
    </svg>
  );
}

const FOOTER_COLUMNS = [
  {
    title: 'Casos de uso',
    links: [
      { label: 'Gestión de leads', href: '/#beneficios', isRoute: false },
      { label: 'Cartera de clientes', href: '/#beneficios', isRoute: false },
      { label: 'Pipeline de ventas', href: '/#flujos', isRoute: false },
      { label: 'Automatización comercial', href: '/#flujos', isRoute: false },
      { label: 'Reportes ejecutivos', href: '/#contexto', isRoute: false },
    ],
  },
  {
    title: 'Portales',
    links: [
      { label: 'Panel Administrador', href: '/admin', isRoute: true },
      { label: 'Espacio Empleado', href: '/employee', isRoute: true },
      { label: 'Portal de Cliente', href: '/client', isRoute: true },
      { label: 'Aislamiento por rol', href: '/#portales', isRoute: false },
      { label: 'Auditoría inmutable', href: '/#planes', isRoute: false },
    ],
  },
  {
    title: 'Recursos',
    links: [
      { label: 'Planes y precios', href: '/#planes', isRoute: false },
      { label: 'Casos de éxito', href: '/#testimonios', isRoute: false },
      { label: 'Preguntas frecuentes', href: '/#faq', isRoute: false },
      { label: 'Arquitectura RBAC', href: '/#planes', isRoute: false },
    ],
  },
  {
    title: 'Cuenta',
    links: [
      { label: 'Iniciar sesión', href: '/login', isRoute: true },
      { label: 'Crear cuenta', href: '/register', isRoute: true },
      { label: 'Recuperar clave', href: '/forgot-password', isRoute: true },
      { label: 'Ir al inicio', href: '/', isRoute: true },
    ],
  },
];

export function PublicFooter() {
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>): void => {
    const rect = wordmarkRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = (): void => {
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <div className="relative">
      {/* Compact smooth transition into pure-black footer */}
      <div
        aria-hidden="true"
        className="relative z-10 -my-0.5 h-10 bg-gradient-to-b from-white to-[#050507] transition-colors duration-300 sm:h-12 landing-dark:from-[#090A0F] landing-dark:to-[#050507]"
      />

      <footer className="relative overflow-hidden bg-[#050507] text-zinc-400">
        <div className="mx-auto w-full max-w-[1440px] px-6 pt-16 pb-8 sm:px-10 lg:px-14 lg:pt-20">
          {/* Top 5-Column Directory Grid (matching reference video) */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-12 lg:gap-8">
            {/* Column 1: Category label + Trust Badge */}
            <div className="col-span-2 flex flex-col justify-between gap-8 sm:col-span-3 lg:col-span-4">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-zinc-300 uppercase">
                  Tecnología
                </p>
                <p className="mt-3 max-w-xs text-xs leading-relaxed text-zinc-500">
                  Plataforma comercial diseñada para equipos modernos con control de acceso por rol
                  y trazabilidad en tiempo real.
                </p>
              </div>

              <div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 rounded-lg border border-white/[0.10] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <FooterBrandBadgeIcon />
                  <span>
                    <strong className="font-semibold text-white">crm</strong>{' '}
                    <span className="text-zinc-400">Ventas · RBAC</span>
                  </span>
                </Link>
              </div>
            </div>

            {/* Columns 2..5: Clean Editorial Link Lists with ↗ arrows */}
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="lg:col-span-2">
                <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-300">
                  <span>{col.title}</span>
                  <span className="text-[11px] text-zinc-600" aria-hidden="true">
                    ↗
                  </span>
                </p>
                <ul className="mt-4 space-y-2.5 text-[13px] text-zinc-500">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {item.isRoute ? (
                        <Link
                          to={item.href}
                          className="transition-colors duration-200 hover:text-white"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          className="transition-colors duration-200 hover:text-white"
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Centerpiece: Giant Full-Width Mouse-Illuminated Wordmark (LESSE-style) */}
          <div
            ref={wordmarkRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative mt-14 mb-8 flex w-full cursor-default items-center justify-center overflow-hidden py-3 select-none sm:mt-20 sm:mb-10"
          >
            {/* Base subtle embossed dark wordmark */}
            <p
              aria-label="CRM Ventas"
              className="w-full text-center font-display text-[clamp(3.25rem,13vw,13.5rem)] leading-[0.86] font-semibold tracking-[-0.045em] whitespace-nowrap text-transparent uppercase transition-all duration-300"
              style={{
                backgroundImage: spotlight.active
                  ? `radial-gradient(280px circle at ${spotlight.x}px ${spotlight.y}px, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.22) 42%, rgba(255,255,255,0.065) 74%)`
                  : 'linear-gradient(180deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.035) 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextStroke: '1px rgba(255,255,255,0.045)',
              }}
            >
              CRMVENTAS
            </p>
          </div>

          {/* Bottom 4-Slot Micro Strip (matching video's INSTAGRAM / LINKEDIN / DRIBBBLE / MAIL row) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6 font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
            <a href="/#beneficios" className="transition-colors hover:text-white">
              Plataforma
            </a>
            <a href="/#portales" className="transition-colors hover:text-white">
              Portales RBAC
            </a>
            <a href="/#planes" className="transition-colors hover:text-white">
              Arquitectura
            </a>
            <span className="text-zinc-600">© {new Date().getFullYear()} CRM Ventas</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
