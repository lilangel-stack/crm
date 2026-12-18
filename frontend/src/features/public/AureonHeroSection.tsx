import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import type { HealthStatus } from '../../types/api.types';

export interface AureonHeroSectionProps {
  health: HealthStatus | null;
  loadingHealth: boolean;
  healthError: string | null;
  isAuthenticated: boolean;
  dashboardPath: string;
}

const MATRIX_TOKENS = [
  'PIPELINE_SYNC',
  'RBAC:VERIFIED',
  'USD_48,200',
  'STAGE:WON',
  'AUTH_JWT_OK',
  'CLIENT_SCOPE',
  'AUDIT_HASH:9A3F',
  'CONV_RATE:34.8%',
  'PRISMA_TX',
  'SESSION_ROTATE',
  'LEAD_SCORE:92',
  'CRM_API_V1',
  'OWNER_POLICY',
  'DEAL_CLOSE',
  'LATENCY:11ms',
  'OPPORTUNITY_ID',
];

const ARC_COINS = [
  { id: 1, x: '26%', y: '34%', size: 54, tilt: -26, delay: '0s', label: 'Lead' },
  { id: 2, x: '37%', y: '18%', size: 64, tilt: -14, delay: '0.6s', label: 'Propuesta' },
  { id: 3, x: '50%', y: '11%', size: 74, tilt: 0, delay: '1.1s', label: 'Negociación' },
  { id: 4, x: '63%', y: '19%', size: 62, tilt: 16, delay: '1.7s', label: 'Cierre' },
  { id: 5, x: '74%', y: '35%', size: 54, tilt: 28, delay: '2.2s', label: 'Ingreso' },
];

const POWERED_BY = ['NestJS', 'React 19', 'PostgreSQL', 'Prisma ORM', 'Argon2id', 'RBAC', 'Docker'];

function GoldCoinSvg({ size, tilt }: { size: number; tilt: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className="coin-disc drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out"
      style={{ transform: `perspective(420px) rotateY(${tilt}deg)` }}
    >
      <defs>
        <linearGradient id="gold-rim" x1="10" y1="8" x2="72" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="35%" stopColor="#d4a038" />
          <stop offset="70%" stopColor="#8c621b" />
          <stop offset="100%" stopColor="#f5cf6b" />
        </linearGradient>
        <radialGradient id="gold-face" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="32%" stopColor="#d9a441" />
          <stop offset="78%" stopColor="#9c6f20" />
          <stop offset="100%" stopColor="#5e400e" />
        </radialGradient>
      </defs>
      {/* 3D thickness edge */}
      <ellipse cx="42" cy="41" rx="34" ry="34" fill="#6b4a13" />
      {/* Main coin outer rim */}
      <circle cx="39" cy="39" r="34" fill="url(#gold-rim)" />
      {/* Inner recessed face */}
      <circle
        cx="39"
        cy="39"
        r="27.5"
        fill="url(#gold-face)"
        stroke="#fef08a"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      {/* Classical milled dots ring */}
      <circle
        cx="39"
        cy="39"
        r="24"
        stroke="#4a3108"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="2 3.5"
      />
      {/* Embossed dollar emblem */}
      <text
        x="39"
        y="48"
        textAnchor="middle"
        fill="#fef9c3"
        fillOpacity="0.92"
        fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
        fontWeight="700"
        fontSize="31"
        style={{ filter: 'drop-shadow(0px 1px 1px rgba(68,42,6,0.8))' }}
      >
        $
      </text>
    </svg>
  );
}

function TelemetryMatrixCanvas({
  pointer,
}: {
  pointer: { x: number; y: number; active: boolean };
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef(pointer);

  useEffect(() => {
    pointerRef.current = pointer;
  }, [pointer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const cells: Array<{ x: number; y: number; text: string; phase: number }> = [];

    const buildGrid = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cells.length = 0;
      const colStep = 148;
      const rowStep = 26;
      const cols = Math.ceil(rect.width / colStep) + 1;
      const rows = Math.ceil(rect.height / rowStep) + 1;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const offsetX = r % 2 === 0 ? 0 : 54;
          const token = MATRIX_TOKENS[(r * 7 + c * 3) % MATRIX_TOKENS.length];
          cells.push({
            x: c * colStep + offsetX,
            y: r * rowStep + 18,
            text: token,
            phase: (r * 0.43 + c * 0.71) % (Math.PI * 2),
          });
        }
      }
    };

    buildGrid();
    window.addEventListener('resize', buildGrid);

    const render = (now: number): void => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';

      const t = now * 0.0012;
      const { x: px, y: py, active } = pointerRef.current;

      for (const cell of cells) {
        const dx = cell.x - px;
        const dy = cell.y - py;
        const dist = Math.hypot(dx, dy);
        const radius = 190;
        const proximity = active && dist < radius ? 1 - dist / radius : 0;

        // Ambient fade near edges so center & hands shine
        const wave = (Math.sin(t + cell.phase) + 1) * 0.5;
        const baseAlpha = 0.035 + wave * 0.04;
        const alpha = Math.min(0.42, baseAlpha + proximity * 0.34);

        if (proximity > 0.35) {
          ctx.fillStyle = `rgba(250, 224, 150, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(212, 212, 216, ${alpha.toFixed(3)})`;
        }
        ctx.fillText(cell.text, cell.x, cell.y);
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', buildGrid);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export function AureonHeroSection({
  health,
  loadingHealth,
  healthError,
  isAuthenticated,
  dashboardPath,
}: AureonHeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0, active: false });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hoveredCoin, setHoveredCoin] = useState<number | null>(null);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>): void => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;
    setPointer({ x: relX, y: relY, active: true });

    const normX = (relX / rect.width - 0.5) * 2;
    const normY = (relY / rect.height - 0.5) * 2;
    setParallax({ x: normX * 10, y: normY * 6 });
  };

  const handleMouseLeave = (): void => {
    setPointer((prev) => ({ ...prev, active: false }));
    setParallax({ x: 0, y: 0 });
  };

  return (
    <>
      <section
        ref={heroRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative overflow-hidden border-b border-white/[0.08] bg-[#08080a]"
      >
        {/* Interactive monospaced telemetry background */}
        <TelemetryMatrixCanvas pointer={pointer} />

        {/* Soft central ambient illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_38%,rgba(217,164,65,0.08),transparent_70%)]"
        />

        {/* Neo-Classical Hands Artwork (desktop & tablet) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 bottom-20 hidden overflow-hidden md:block"
        >
          <img
            src="/hero/hand-left.jpg"
            alt=""
            className="absolute top-[10%] -left-10 w-[40%] max-w-[520px] object-contain opacity-95 mix-blend-lighten transition-transform duration-300 ease-out lg:-left-6 lg:w-[37%]"
            style={{
              transform: `translate3d(${-parallax.x * 0.7}px, ${-parallax.y * 0.5}px, 0)`,
            }}
          />
          <img
            src="/hero/hand-right.jpg"
            alt=""
            className="absolute top-[10%] -right-10 w-[40%] max-w-[520px] object-contain opacity-95 mix-blend-lighten transition-transform duration-300 ease-out lg:-right-6 lg:w-[37%]"
            style={{
              transform: `translate3d(${parallax.x * 0.7}px, ${parallax.y * 0.5}px, 0)`,
            }}
          />
        </div>

        {/* Center Hero Stage */}
        <div className="relative z-10 mx-auto flex min-h-[760px] max-w-7xl flex-col justify-between px-4 pt-8 pb-10 sm:px-6 lg:px-8">
          {/* Interactive Parabolic Arc of Gold Coins */}
          <div className="relative mx-auto h-48 w-full max-w-3xl sm:h-56 lg:h-64">
            {/* Subtle dashed trajectory arc */}
            <svg
              viewBox="0 0 700 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            >
              <path
                d="M 110 190 Q 350 -15 590 190"
                stroke="url(#arc-stroke)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <defs>
                <linearGradient id="arc-stroke" x1="110" y1="190" x2="590" y2="190">
                  <stop offset="0%" stopColor="#d4a038" stopOpacity="0" />
                  <stop offset="50%" stopColor="#fde68a" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#d4a038" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {ARC_COINS.map((coin) => {
              const isHovered = hoveredCoin === coin.id;
              return (
                <div
                  key={coin.id}
                  onMouseEnter={() => setHoveredCoin(coin.id)}
                  onMouseLeave={() => setHoveredCoin(null)}
                  className="coin-interactive animate-coin-float group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                  style={{
                    left: coin.x,
                    top: coin.y,
                    animationDelay: coin.delay,
                  }}
                >
                  <div
                    className="transition-transform duration-300 ease-out"
                    style={{
                      transform: `translate3d(${parallax.x * 0.35}px, ${parallax.y * 0.35}px, 0) scale(${isHovered ? 1.12 : 1})`,
                    }}
                  >
                    <GoldCoinSvg size={coin.size} tilt={coin.tilt} />
                  </div>
                  <span className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#111113]/90 px-2 py-0.5 font-mono text-[10px] tracking-wider whitespace-nowrap text-amber-200/90 uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    {coin.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Editorial Headline & Pill CTAs */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2.5">
              <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-400 uppercase">
                // Infraestructura Comercial Moderna
              </span>
              {loadingHealth ? (
                <Badge variant="neutral">Verificando API...</Badge>
              ) : health?.status === 'ok' ? (
                <Badge variant="success" dot>
                  Backend y PostgreSQL operativos
                </Badge>
              ) : (
                <Badge variant="warning" dot>
                  {healthError ? 'API sin conexión' : 'Base de datos degradada'}
                </Badge>
              )}
            </div>

            <h1 className="font-display text-4xl leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-5xl lg:text-[62px]">
              Gestiona tus clientes, ventas y operaciones.
              <span className="mt-1.5 block bg-gradient-to-r from-zinc-200 via-amber-100/90 to-zinc-400 bg-clip-text text-transparent">
                El futuro comercial comienza aquí.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Centraliza clientes, oportunidades, tareas y auditoría en una plataforma monolito
              modular con seguridad RBAC validada en servidor y portales dedicados por rol.
            </p>

            {/* Aureon-style pill CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardPath}
                    className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-950 uppercase shadow-[0_0_30px_rgba(255,255,255,0.18)] transition-all hover:scale-[1.02] hover:bg-zinc-200"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                    Ir al Dashboard
                  </Link>
                  <a
                    href="#acceso"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-200 uppercase backdrop-blur-xs transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                  >
                    Cambiar cuenta
                  </a>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-950 uppercase shadow-[0_0_30px_rgba(255,255,255,0.18)] transition-all hover:scale-[1.02] hover:bg-zinc-200"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                    Iniciar sesión
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 font-mono text-xs font-medium tracking-[0.14em] text-zinc-200 uppercase backdrop-blur-xs transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                  >
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Bottom Trust / Stack Strip (like "POWERED BY" in the video) */}
          <div className="mt-14 border-t border-white/[0.07] pt-7">
            <p className="text-center font-mono text-[10px] tracking-[0.26em] text-zinc-500 uppercase">
              Impulsado por
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-9 gap-y-3">
              {POWERED_BY.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-semibold tracking-wider text-zinc-500 uppercase transition-colors hover:text-zinc-200 sm:text-sm"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Framed Dashboard Perspective Band (inspired by 0:07-0:09 in the video) */}
      <section className="border-b border-white/[0.07] bg-[#0a0a0c]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.18em] text-zinc-500 uppercase">
                // Plataforma Unificada
              </p>
              <h2 className="mt-2 font-display text-3xl leading-[1.1] font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                Una nueva perspectiva de cómo trabaja{' '}
                <span className="text-zinc-400">tu operación comercial</span>
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-zinc-400 lg:col-span-5">
              Un solo monolito modular para administrar clientes, pipeline de ventas, tareas y
              reportes ejecutivos en tiempo real con trazabilidad completa en PostgreSQL.
            </p>
          </div>

          {/* Framed Obsidian Dashboard Preview Window */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.10] bg-[#101013] shadow-[0_30px_90px_rgba(0,0,0,0.8)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0c0c0f] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="ml-3 font-mono text-[11px] text-zinc-500">
                  crm.local / dashboard · api/v1
                </span>
              </div>
              <Badge variant={health?.status === 'ok' ? 'success' : 'warning'} dot>
                {loadingHealth
                  ? 'Conectando...'
                  : health?.status === 'ok'
                    ? `PostgreSQL ${health.database === 'up' ? 'conectada' : 'degradada'} · ${health.environment}`
                    : 'Servicio sin conexión'}
              </Badge>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-12 lg:p-8">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <p className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                    Valor proyectado del pipeline
                  </p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                      $128,450
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                      +18.4% este mes
                    </span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#0a0a0c] p-4">
                  <svg viewBox="0 0 540 135" className="h-32 w-full" aria-hidden="true">
                    <defs>
                      <linearGradient id="preview-curve" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[30, 65, 100].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="540"
                        y2={y}
                        stroke="rgba(255,255,255,0.05)"
                        strokeDasharray="3 5"
                      />
                    ))}
                    <path
                      d="M 10 108 L 80 94 L 155 98 L 225 70 L 300 76 L 375 44 L 450 50 L 530 22 L 530 130 L 10 130 Z"
                      fill="url(#preview-curve)"
                    />
                    <polyline
                      fill="none"
                      stroke="#f5d57a"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points="10,108 80,94 155,98 225,70 300,76 375,44 450,50 530,22"
                    />
                    <circle
                      cx="375"
                      cy="44"
                      r="4"
                      fill="#ffffff"
                      stroke="#0a0a0c"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
                <div className="rounded-xl border border-white/[0.07] bg-[#151518] p-4">
                  <p className="text-xs text-zinc-500">Servicio Backend</p>
                  <p className="mt-2 text-base font-semibold text-white">
                    {loadingHealth ? '...' : (health?.service ?? 'crm-backend')}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-emerald-400">4 Capas · NestJS</p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#151518] p-4">
                  <p className="text-xs text-zinc-500">Seguridad RBAC</p>
                  <p className="mt-2 text-base font-semibold text-white">Anti-IDOR</p>
                  <p className="mt-1 font-mono text-[11px] text-zinc-400">JWT + HttpOnly</p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#151518] p-4">
                  <p className="text-xs text-zinc-500">Portales activos</p>
                  <p className="mt-2 text-base font-semibold text-white">3 Roles</p>
                  <p className="mt-1 font-mono text-[11px] text-zinc-400">Admin · Emp · Cliente</p>
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-white/[0.10] bg-white/[0.04] p-4">
                  <p className="text-xs text-zinc-400">Acceso directo</p>
                  <Link
                    to={isAuthenticated ? dashboardPath : '/login'}
                    className="mt-3 inline-flex items-center justify-center rounded-full bg-white px-3 py-2 font-mono text-[11px] font-medium tracking-wider text-zinc-950 uppercase transition-colors hover:bg-zinc-200"
                  >
                    {isAuthenticated ? 'Abrir panel →' : 'Entrar ahora →'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
