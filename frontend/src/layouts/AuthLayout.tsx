import { Link, Outlet } from 'react-router-dom';
import { InteractiveAsciiBackground } from '../components/ui/InteractiveAsciiBackground';

function GeometricBrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
      <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="2.6" />
      <path
        d="M8.5 24.5C13.5 18 20.5 13 28.5 11.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DottedPillarsArtwork() {
  return (
    <svg
      viewBox="0 0 520 620"
      fill="none"
      aria-hidden="true"
      className="h-full w-full object-cover opacity-90 select-none"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <pattern id="halftone-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.8" cy="1.8" r="1.15" fill="#d4d4d8" />
        </pattern>
        <pattern id="halftone-fine" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.85" fill="#71717a" />
        </pattern>
        <linearGradient id="pillar-shade-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#a1a1aa" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#09090b" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="pillar-fade-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="80%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
        </linearGradient>
        <mask id="pillar-mask-1">
          <rect x="44" y="24" width="128" height="596" fill="url(#pillar-fade-v)" />
        </mask>
        <mask id="pillar-mask-2">
          <rect x="210" y="112" width="112" height="508" fill="url(#pillar-fade-v)" />
        </mask>
        <mask id="pillar-mask-3">
          <rect x="358" y="28" width="128" height="592" fill="url(#pillar-fade-v)" />
        </mask>
      </defs>

      {/* Subtle atmospheric glow */}
      <radialGradient id="ambient-monochrome" cx="50%" cy="38%" r="60%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
      </radialGradient>
      <rect width="520" height="620" fill="url(#ambient-monochrome)" />

      {/* Left tall pillar */}
      <g mask="url(#pillar-mask-1)">
        {/* Capital */}
        <path
          d="M46 30 H168 L156 54 H150 L144 82 H70 L64 54 H58 Z"
          fill="url(#halftone-dots)"
          opacity="0.85"
        />
        <rect
          x="64"
          y="84"
          width="88"
          height="10"
          rx="2"
          fill="url(#halftone-dots)"
          opacity="0.9"
        />
        {/* Fluted shaft */}
        <rect x="74" y="96" width="68" height="476" fill="url(#halftone-fine)" opacity="0.55" />
        <rect x="74" y="96" width="14" height="476" fill="url(#halftone-dots)" opacity="0.95" />
        <rect x="94" y="96" width="10" height="476" fill="url(#halftone-dots)" opacity="0.65" />
        <rect x="110" y="96" width="8" height="476" fill="url(#halftone-dots)" opacity="0.4" />
        <rect x="126" y="96" width="6" height="476" fill="url(#halftone-fine)" opacity="0.25" />
        {/* Base */}
        <path d="M64 574 H152 L162 596 H54 Z" fill="url(#halftone-dots)" opacity="0.8" />
        <rect x="46" y="598" width="124" height="18" fill="url(#halftone-fine)" opacity="0.7" />
      </g>

      {/* Center mid pillar */}
      <g mask="url(#pillar-mask-2)">
        <path
          d="M214 120 H318 L308 144 H302 L296 168 H236 L230 144 H224 Z"
          fill="url(#halftone-dots)"
          opacity="0.78"
        />
        <rect
          x="230"
          y="170"
          width="72"
          height="8"
          rx="2"
          fill="url(#halftone-dots)"
          opacity="0.8"
        />
        <rect x="238" y="180" width="56" height="394" fill="url(#halftone-fine)" opacity="0.45" />
        <rect x="238" y="180" width="11" height="394" fill="url(#halftone-dots)" opacity="0.88" />
        <rect x="255" y="180" width="9" height="394" fill="url(#halftone-dots)" opacity="0.55" />
        <rect x="270" y="180" width="6" height="394" fill="url(#halftone-fine)" opacity="0.32" />
        <path d="M228 576 H304 L314 598 H218 Z" fill="url(#halftone-dots)" opacity="0.7" />
        <rect x="210" y="600" width="112" height="16" fill="url(#halftone-fine)" opacity="0.6" />
      </g>

      {/* Right tall pillar */}
      <g mask="url(#pillar-mask-3)">
        <path
          d="M362 34 H482 L470 60 H464 L458 88 H386 L380 60 H374 Z"
          fill="url(#halftone-dots)"
          opacity="0.88"
        />
        <rect
          x="378"
          y="90"
          width="88"
          height="10"
          rx="2"
          fill="url(#halftone-dots)"
          opacity="0.9"
        />
        <rect x="388" y="102" width="68" height="470" fill="url(#halftone-fine)" opacity="0.55" />
        <rect x="388" y="102" width="15" height="470" fill="url(#halftone-dots)" opacity="0.95" />
        <rect x="409" y="102" width="10" height="470" fill="url(#halftone-dots)" opacity="0.62" />
        <rect x="426" y="102" width="8" height="470" fill="url(#halftone-dots)" opacity="0.35" />
        <path d="M378 574 H466 L478 596 H366 Z" fill="url(#halftone-dots)" opacity="0.82" />
        <rect x="358" y="598" width="128" height="18" fill="url(#halftone-fine)" opacity="0.72" />
      </g>

      {/* Subtle architectural shade sweep */}
      <rect width="520" height="620" fill="url(#pillar-shade-l)" opacity="0.06" />
    </svg>
  );
}

export function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08080a] p-4 text-zinc-100 sm:p-6 lg:p-8">
      <InteractiveAsciiBackground />
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0e0e10]/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-md lg:min-h-[620px] lg:grid-cols-12">
        <div className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-6 lg:px-12">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
            >
              ← Volver a la página pública
            </Link>
            <span className="text-[11px] font-medium tracking-wider text-zinc-600 uppercase">
              CRM Ventas
            </span>
          </div>

          <main className="mx-auto my-8 w-full max-w-sm">
            <div className="mb-7 flex flex-col items-center">
              <Link
                to="/"
                aria-label="CRM Ventas"
                className="text-white transition-opacity hover:opacity-80"
              >
                <GeometricBrandMark className="h-10 w-10" />
              </Link>
            </div>
            <Outlet />
          </main>

          <p className="text-center text-[11px] text-zinc-600">
            Sesiones JWT + Refresh Token rotatorio HttpOnly · RBAC verificado en servidor.
          </p>
        </div>

        <aside className="relative hidden overflow-hidden border-l border-white/[0.07] bg-[#0a0a0c] lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0">
            <DottedPillarsArtwork />
          </div>

          <div className="relative z-10 flex items-center justify-end p-6">
            <span className="rounded-full border border-white/[0.09] bg-[#0e0e10]/80 px-3 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur-sm">
              CRM Ventas · Acceso Seguro
            </span>
          </div>

          <div className="relative z-10 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/85 to-transparent p-8 pt-16">
            <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
              Arquitectura Empresarial
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-white">
              Control total de clientes, ventas y operaciones en un entorno minimalista y seguro.
            </h2>
          </div>
        </aside>
      </div>
    </div>
  );
}
