import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/useAuth';
import { useToast } from '../../components/feedback/useToast';
import { Badge, LoadingState } from '../../components/ui';
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckSquareIcon,
  ShieldIcon,
  TrendingUpIcon,
  UsersIcon,
} from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { AdminDashboardData } from '../../types/insights.types';

const STAGE_LABELS: Record<string, { label: string; short: string }> = {
  NEW: { label: 'Nuevas', short: 'NEW' },
  QUALIFIED: { label: 'Calificadas', short: 'QLF' },
  PROPOSAL: { label: 'Propuesta', short: 'PRP' },
  NEGOTIATION: { label: 'Negociación', short: 'NEG' },
  WON: { label: 'Ganadas', short: 'WON' },
  LOST: { label: 'Perdidas', short: 'LST' },
};

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    void reportsService
      .getAdminDashboard()
      .then((res) => {
        setData(res);
        const bestIdx = res.opportunitiesByStage.reduce(
          (maxIdx, item, idx, arr) =>
            item.totalAmount > (arr[maxIdx]?.totalAmount ?? -1) ? idx : maxIdx,
          0,
        );
        setSelectedIdx(bestIdx);
      })
      .catch((err) => {
        notify({
          title: 'Error cargando dashboard administrativo',
          description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading || !data) {
    return <LoadingState message="Cargando indicadores ejecutivos..." />;
  }

  const totalCommercialValue = data.kpis.openPipelineAmount + data.kpis.wonAmount;
  const maxStageAmount = Math.max(1, ...data.opportunitiesByStage.map((s) => s.totalAmount));
  const chartPoints = data.opportunitiesByStage.map((item, idx) => {
    const x =
      data.opportunitiesByStage.length > 1
        ? 56 + (idx / (data.opportunitiesByStage.length - 1)) * 788
        : 450;
    const y = 176 - Math.round((item.totalAmount / maxStageAmount) * 130);
    const meta = STAGE_LABELS[item.stage] ?? { label: item.stage, short: item.stage };
    return { x, y, ...item, label: meta.label, short: meta.short };
  });

  const safeIdx = Math.min(selectedIdx, Math.max(0, chartPoints.length - 1));
  const activePoint = chartPoints[safeIdx];
  const smoothLinePath = buildSmoothPath(chartPoints);
  const smoothAreaPath =
    chartPoints.length > 1
      ? `${smoothLinePath} L ${chartPoints[chartPoints.length - 1].x} 196 L ${chartPoints[0].x} 196 Z`
      : '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Resumen Administrativo
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Bienvenido, <span className="text-[#d9b2c9]">{user?.firstName ?? 'Administrador'}</span>
            . Indicadores en vivo de usuarios, clientes, ventas y auditoría.
          </p>
        </div>
        <Badge variant="success" dot>
          Sistema en línea
        </Badge>
      </div>

      {/* 3-Column Helios Bento Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Col 1: Total Commercial Value + Operational CTA */}
        <div className="flex flex-col gap-5 xl:col-span-4">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-16 h-48 w-48 rounded-full bg-[#d9b2c9]/22 blur-3xl"
            />
            <div className="relative z-10 flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-300">Pipeline Total Comercial</p>
              <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-zinc-200">
                Global
              </span>
            </div>
            <p className="relative z-10 mt-5 text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
              {formatUsd(totalCommercialValue)}
            </p>
            <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span>
                Abierto:{' '}
                <strong className="font-medium text-zinc-200 tabular-nums">
                  {formatUsd(data.kpis.openPipelineAmount)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">
                Ganado: <strong className="tabular-nums">{formatUsd(data.kpis.wonAmount)}</strong>
              </span>
            </div>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014] p-6 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 -bottom-12 h-36 rounded-full bg-[#d9b2c9]/26 blur-3xl"
            />
            <div className="relative z-10 space-y-2">
              <h2 className="text-base font-semibold text-white">Seguimiento Operativo</h2>
              <p className="text-xs leading-relaxed text-zinc-400">
                Hay {data.kpis.pendingTasks} tareas abiertas y {data.kpis.activeEmployees} empleados
                activos operando sobre la cartera comercial.
              </p>
            </div>
            <Link
              to="/admin/tasks"
              className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-full border border-[#d9b2c9]/40 bg-gradient-to-r from-[#d9b2c9]/35 via-[#c59ab5]/30 to-[#d9b2c9]/35 px-6 py-2.5 text-xs font-medium text-white shadow-[0_0_25px_rgba(217,178,201,0.22)] transition-all hover:scale-[1.02] hover:border-[#d9b2c9]/60"
            >
              <CheckSquareIcon className="h-3.5 w-3.5" />
              Gestionar tareas
            </Link>
          </div>
        </div>

        {/* Col 2: Pipeline por etapa (Helios Watchlist Style) */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Pipeline por etapa</h2>
            <Link
              to="/admin/sales"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Ver ventas
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 divide-y divide-white/[0.06]">
            {data.opportunitiesByStage.map((item) => {
              const meta = STAGE_LABELS[item.stage] ?? { label: item.stage, short: item.stage };
              const share =
                totalCommercialValue > 0
                  ? ((item.totalAmount / totalCommercialValue) * 100).toFixed(1)
                  : '0.0';
              const isLost = item.stage === 'LOST';
              return (
                <div
                  key={item.stage}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] font-mono text-[10px] font-semibold text-zinc-200">
                      {meta.short}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-100">{meta.label}</p>
                      <p className="text-[11px] text-zinc-500">
                        {item.count} {item.count === 1 ? 'oportunidad' : 'oportunidades'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white tabular-nums">
                      {formatUsd(item.totalAmount)}
                    </p>
                    <p
                      className={`text-[11px] font-medium tabular-nums ${
                        isLost ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {isLost ? `-${share}%` : `+${share}%`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Col 3: 2x2 Executive KPI Mini-Cards */}
        <section
          aria-label="KPIs ejecutivos"
          className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Indicadores Ejecutivos</h2>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Reportes
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid flex-1 grid-cols-2 gap-3.5">
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {data.kpis.activeUsers}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-400">
                  {data.kpis.activeEmployees} empleados
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                  <UsersIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Usuarios activos</span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {data.kpis.totalCustomers}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#d9b2c9]">Cartera total</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                  <BuildingIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Clientes</span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {data.kpis.auditEventsLast24h}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-zinc-400">Últimas 24h</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                  <ShieldIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Auditoría</span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {data.kpis.pendingTasks}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-amber-300">Abiertas</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                  <CheckSquareIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Tareas</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Smooth Helios Curve + Recent Audit */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <TrendingUpIcon className="h-5 w-5 text-[#d9b2c9]" />
              <h2 className="text-base font-semibold text-white">Curva Comercial del Pipeline</h2>
            </div>
            {activePoint && (
              <div className="inline-flex items-center gap-3 rounded-full border border-white/[0.10] bg-[#17171d] px-4 py-1.5 text-xs">
                <span className="text-zinc-400">{activePoint.label}</span>
                <strong className="text-white tabular-nums">
                  {formatUsd(activePoint.totalAmount)}
                </strong>
              </div>
            )}
          </div>

          <div className="mt-5 overflow-x-auto">
            <svg
              viewBox="0 0 900 226"
              className="h-56 w-full min-w-[520px]"
              aria-label="Curva de pipeline"
            >
              <defs>
                <linearGradient id="admin-helios-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d9b2c9" stopOpacity="0.34" />
                  <stop offset="65%" stopColor="#8f6d82" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#101014" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 0.5, 1].map((ratio) => {
                const y = Math.round(176 - ratio * 130);
                return (
                  <line
                    key={ratio}
                    x1="52"
                    y1={y}
                    x2="860"
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 5"
                  />
                );
              })}
              {smoothAreaPath && <path d={smoothAreaPath} fill="url(#admin-helios-fill)" />}
              {smoothLinePath && (
                <path
                  d={smoothLinePath}
                  fill="none"
                  stroke="#d9b2c9"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1={activePoint.y}
                  x2={activePoint.x}
                  y2="196"
                  stroke="rgba(217,178,201,0.45)"
                  strokeDasharray="4 4"
                />
              )}
              {chartPoints.map((pt, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <g
                    key={pt.stage}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => setSelectedIdx(idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 6 : 3.5}
                      fill={isSelected ? '#f5d9ea' : '#d9b2c9'}
                      stroke="#101014"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y="216"
                      textAnchor="middle"
                      className={`font-mono text-[11px] ${
                        isSelected ? 'fill-white font-semibold' : 'fill-zinc-500'
                      }`}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Actividad de auditoría</h2>
            <Link
              to="/admin/audit"
              className="text-xs font-medium text-[#d9b2c9] transition-colors hover:text-white"
            >
              Ver todo →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/[0.06]">
            {data.recentAuditLogs.length === 0 ? (
              <p className="py-8 text-sm text-zinc-500">Sin eventos recientes.</p>
            ) : (
              data.recentAuditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <Badge variant="neutral">{log.action}</Badge>
                    <p className="mt-1 truncate text-zinc-400">
                      {log.entityType} · {log.actorEmail ?? 'Sistema'}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-zinc-500 tabular-nums">
                    {new Date(log.createdAt).toLocaleTimeString('es-CO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
