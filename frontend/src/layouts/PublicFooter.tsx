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
  const [spotlight, setSpotlight] = useState({ x: 600, y: 85, active: false });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>): void => {
    const rect = wordmarkRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    setSpotlight({
      x: ((event.clientX - rect.left) / rect.width) * 1200,
      y: ((event.clientY - rect.top) / rect.height) * 175,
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

      <footer className="relative flex min-h-[calc(100vh-72px)] flex-col justify-between overflow-hidden bg-[#050507] text-zinc-300">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 pt-20 pb-10 sm:px-10 lg:px-14 lg:pt-28 lg:pb-12">
          {/* Top 5-Column Directory Grid (matching reference video) */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-12 lg:gap-8">
            {/* Column 1: Category label + Trust Badge */}
            <div className="col-span-2 flex flex-col justify-between gap-8 sm:col-span-3 lg:col-span-4">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-zinc-200 uppercase">
                  Tecnología
                </p>
                <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-zinc-400">
                  Plataforma comercial diseñada para equipos modernos con control de acceso por rol
                  y trazabilidad en tiempo real.
                </p>
              </div>

              <div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 rounded-lg bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:bg-white/[0.12]"
                >
                  <FooterBrandBadgeIcon />
                  <span>
                    <strong className="font-semibold text-white">crm</strong>{' '}
                    <span className="text-zinc-300">Ventas · RBAC</span>
                  </span>
                </Link>
              </div>
            </div>

            {/* Columns 2..5: Clean Editorial Link Lists with ↗ arrows */}
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="lg:col-span-2">
                <p className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-zinc-100">
                  <span>{col.title}</span>
                  <span className="text-[11px] text-zinc-500" aria-hidden="true">
                    ↗
                  </span>
                </p>
                <ul className="mt-4 space-y-3 text-[13.5px] text-zinc-400">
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

          {/* Bottom Group: Giant Full-Width Wordmark anchored right above the bottom micro-strip */}
          <div className="mt-auto pt-12">
            <div
              ref={wordmarkRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative mb-2 w-full cursor-default pt-4 pb-1 select-none sm:mb-3"
            >
              <svg
                viewBox="0 0 1200 175"
                role="img"
                aria-label="CRM Ventas"
                className="block h-auto w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="footer-wordmark-base" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.10" />
                  </linearGradient>
                  <radialGradient
                    id="footer-wordmark-spot"
                    gradientUnits="userSpaceOnUse"
                    cx={spotlight.x}
                    cy={spotlight.y}
                    r="230"
                  >
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                    <stop offset="45%" stopColor="#ffffff" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
                  </radialGradient>
                </defs>
                <text
                  x="600"
                  y="150"
                  textAnchor="middle"
                  textLength="1184"
                  lengthAdjust="spacingAndGlyphs"
                  fill={
                    spotlight.active ? 'url(#footer-wordmark-spot)' : 'url(#footer-wordmark-base)'
                  }
                  fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize="168"
                >
                  CRMVENTAS
                </text>
              </svg>
            </div>

            {/* Bottom 4-Slot Micro Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 font-mono text-[10.5px] tracking-[0.18em] text-zinc-400 uppercase">
              <a href="/#beneficios" className="transition-colors hover:text-white">
                Plataforma
              </a>
              <a href="/#portales" className="transition-colors hover:text-white">
                Portales RBAC
              </a>
              <a href="/#planes" className="transition-colors hover:text-white">
                Arquitectura
              </a>
              <span className="text-zinc-500">© {new Date().getFullYear()} CRM Ventas</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
