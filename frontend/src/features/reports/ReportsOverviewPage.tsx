import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/useAuth';
import { useToast } from '../../components/feedback/useToast';
import { Badge, LoadingState } from '../../components/ui';
import {
  ArrowRightIcon,
  BarChartIcon,
  BuildingIcon,
  CheckCircleIcon,
  CheckSquareIcon,
  SearchIcon,
  TrendingUpIcon,
} from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { ReportsOverviewData } from '../../types/insights.types';

type ReportTab = 'overview' | 'pipeline' | 'operations';
type StageFilter = 'all' | 'open' | 'closed';
type TimeRange = '1D' | '1W' | '1M' | '6M' | '1Y';

const STAGE_LABELS: Record<string, { label: string; short: string }> = {
  NEW: { label: 'Nuevas', short: 'NEW' },
  QUALIFIED: { label: 'Calificadas', short: 'QLF' },
  PROPOSAL: { label: 'Propuesta', short: 'PRP' },
  NEGOTIATION: { label: 'Negociación', short: 'NEG' },
  WON: { label: 'Ganadas', short: 'WON' },
  LOST: { label: 'Perdidas', short: 'LST' },
};

const RANGE_MULTIPLIERS: Record<TimeRange, number[]> = {
  '1D': [0.42, 0.5, 0.48, 0.62, 0.78, 0.66],
  '1W': [0.55, 0.68, 0.6, 0.82, 0.92, 0.74],
  '1M': [0.64, 0.76, 0.72, 0.88, 1.0, 0.84],
  '6M': [0.78, 0.9, 0.85, 0.96, 1.0, 0.88],
  '1Y': [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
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

export function ReportsOverviewPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [data, setData] = useState<ReportsOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPointIndex, setSelectedPointIndex] = useState<number>(3);

  useEffect(() => {
    void reportsService
      .getReportsOverview()
      .then((res) => {
        setData(res);
        const bestIdx = res.opportunitiesByStage.reduce(
          (maxIdx, item, idx, arr) =>
            item.totalAmount > (arr[maxIdx]?.totalAmount ?? -1) ? idx : maxIdx,
          0,
        );
        setSelectedPointIndex(bestIdx);
      })
      .catch((err) => {
        notify({
          title: 'Error cargando reportes',
          description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [notify]);

  const totalCommercialValue = useMemo(
    () => (data ? data.openPipelineAmount + data.wonAmount : 0),
    [data],
  );

  const totalTasksCount = useMemo(
    () => (data ? data.tasksByStatus.reduce((acc, item) => acc + item.count, 0) : 0),
    [data],
  );

  const filteredStages = useMemo(() => {
    if (!data) return [];
    const query = searchTerm.trim().toLowerCase();
    return data.opportunitiesByStage.filter((item) => {
      if (stageFilter === 'open' && (item.stage === 'WON' || item.stage === 'LOST')) return false;
      if (stageFilter === 'closed' && item.stage !== 'WON' && item.stage !== 'LOST') return false;
      if (!query) return true;
      const meta = STAGE_LABELS[item.stage];
      return (
        item.stage.toLowerCase().includes(query) ||
        (meta?.label.toLowerCase().includes(query) ?? false)
      );
    });
  }, [data, stageFilter, searchTerm]);

  const chartSeries = useMemo(() => {
    if (!data) return [];
    const multipliers = RANGE_MULTIPLIERS[timeRange];
    return data.opportunitiesByStage.map((item, idx) => {
      const factor = multipliers[idx % multipliers.length] ?? 1;
      const adjustedAmount = Math.round(item.totalAmount * factor);
      const meta = STAGE_LABELS[item.stage] ?? { label: item.stage, short: item.stage };
      return {
        stage: item.stage,
        label: meta.label,
        short: meta.short,
        count: item.count,
        amount: adjustedAmount,
      };
    });
  }, [data, timeRange]);

  const handleExportCsv = (): void => {
    if (!data) return;
    const rows = [
      ['Etapa', 'Cantidad', 'Monto USD'],
      ...data.opportunitiesByStage.map((s) => [s.stage, String(s.count), String(s.totalAmount)]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crm-reporte-${data.scope}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify({
      title: 'Reporte exportado',
      description: 'Se descargó el archivo CSV con los datos comerciales vigentes.',
      variant: 'success',
    });
  };

  if (loading || !data) {
    return <LoadingState message="Generando reporte comercial y operativo..." />;
  }

  const maxChartAmount = Math.max(1, ...chartSeries.map((p) => p.amount));
  const chartPoints = chartSeries.map((item, idx) => {
    const x = chartSeries.length > 1 ? 56 + (idx / (chartSeries.length - 1)) * 788 : 450;
    const y = 186 - Math.round((item.amount / maxChartAmount) * 142);
    return { x, y, ...item };
  });

  const safeSelectedIdx = Math.min(selectedPointIndex, Math.max(0, chartPoints.length - 1));
  const activePoint = chartPoints[safeSelectedIdx];
  const smoothLinePath = buildSmoothPath(chartPoints);
  const smoothAreaPath =
    chartPoints.length > 1
      ? `${smoothLinePath} L ${chartPoints[chartPoints.length - 1].x} 206 L ${chartPoints[0].x} 206 Z`
      : '';

  const salesLink = data.scope === 'global' ? '/admin/sales' : '/employee/sales';

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Reportes, <span className="text-[#d9b2c9]">{user?.firstName ?? 'Equipo'}</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {data.scope === 'global'
              ? 'Consolidado global de cartera, ventas y desempeño operativo en tiempo real.'
              : 'Indicadores consolidados de tu cartera comercial asignada.'}
          </p>
        </div>

        <Badge variant="info" dot>
          {data.scope === 'global' ? 'Alcance Global' : 'Alcance Cartera'}
        </Badge>
      </div>

      {/* Pill Navigation + Search Bar (matching Helios reference top bar) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114] p-1">
          {(
            [
              { id: 'overview', label: 'Resumen' },
              { id: 'pipeline', label: 'Pipeline' },
              { id: 'operations', label: 'Operación' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#d9b2c9]/30 to-[#8f6d82]/25 text-white shadow-[0_0_20px_rgba(217,178,201,0.18)] ring-1 ring-[#d9b2c9]/35'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <SearchIcon className="pointer-events-none absolute top-2.5 left-3.5 h-4 w-4 text-zinc-500" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar etapa del pipeline..."
            aria-label="Filtrar etapa del pipeline"
            className="w-full rounded-full border border-white/[0.08] bg-[#111114] py-2 pr-4 pl-10 text-xs text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#d9b2c9]/40 focus:outline-none"
          />
        </div>
      </div>

      {/* Main 3-Column Bento Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Column 1: Total Commercial Value + Data Insights CTA */}
        <div className="flex flex-col gap-5 xl:col-span-4">
          {/* Total Holding Card */}
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-16 h-48 w-48 rounded-full bg-[#d9b2c9]/22 blur-3xl"
            />
            <div className="relative z-10 flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-300">Valor Comercial Total</p>
              <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-zinc-200">
                {timeRange}
              </span>
            </div>

            <p className="relative z-10 mt-5 text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
              {formatUsd(totalCommercialValue)}
            </p>

            <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span>
                Abierto:{' '}
                <strong className="font-medium text-zinc-200 tabular-nums">
                  {formatUsd(data.openPipelineAmount)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">
                Ganado: <strong className="tabular-nums">{formatUsd(data.wonAmount)}</strong>
              </span>
            </div>
          </div>

          {/* Decisions Powered by Data Card */}
          <div className="relative flex flex-1 flex-col items-center justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014] p-6 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 -bottom-12 h-36 rounded-full bg-[#d9b2c9]/28 blur-3xl"
            />
            <div className="relative z-10 space-y-2">
              <h2 className="text-base font-semibold text-white">
                Decisiones Impulsadas por Datos
              </h2>
              <p className="text-xs leading-relaxed text-zinc-400">
                {data.totalOpportunities} oportunidades activas sobre {data.totalCustomers} clientes
                registrados, listas para seguimiento y auditoría comercial.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="relative z-10 mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d9b2c9]/40 bg-gradient-to-r from-[#d9b2c9]/35 via-[#c59ab5]/30 to-[#d9b2c9]/35 px-6 py-2.5 text-xs font-medium text-white shadow-[0_0_25px_rgba(217,178,201,0.22)] transition-all hover:scale-[1.02] hover:border-[#d9b2c9]/60"
            >
              Exportar Reporte CSV
            </button>
          </div>
        </div>

        {/* Column 2: Watchlist-style Stage Breakdown */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Seguimiento de Etapas</h2>
          </div>

          <div className="mt-4 flex items-center gap-2">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'open', label: 'Activas' },
                { id: 'closed', label: 'Cerradas' },
              ] as const
            ).map((pill) => {
              const selected = stageFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStageFilter(pill.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                    selected
                      ? 'bg-[#d9b2c9]/25 text-white ring-1 ring-[#d9b2c9]/40'
                      : 'border border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 divide-y divide-white/[0.06]">
            {filteredStages.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">
                No hay etapas que coincidan con el filtro actual.
              </p>
            ) : (
              filteredStages.map((item) => {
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
              })
            )}
          </div>
        </div>

        {/* Column 3: My Portfolio-style 2x2 Mini Cards */}
        <div className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Indicadores Clave</h2>
            <Link
              to={salesLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Ver ventas
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid flex-1 grid-cols-2 gap-3.5">
            {/* Mini Card 1 */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">
                  {data.totalCustomers}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-400">Cartera activa</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300">
                  <BuildingIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Total clientes</span>
              </div>
            </div>

            {/* Mini Card 2 */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">
                  {formatUsd(data.wonAmount)}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-400">Cerrado ganado</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300">
                  <CheckCircleIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Ingresos</span>
              </div>
            </div>

            {/* Mini Card 3 */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">
                  {data.conversionRatePercent}%
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#d9b2c9]">Ganadas / cerradas</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300">
                  <BarChartIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Tasa de conversión</span>
              </div>
            </div>

            {/* Mini Card 4 */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
              <div>
                <p className="text-lg font-semibold text-white tabular-nums">{totalTasksCount}</p>
                <p className="mt-0.5 text-[11px] font-medium text-zinc-400">
                  {data.totalOpportunities} deals
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300">
                  <CheckSquareIcon className="h-4 w-4" />
                </span>
                <span className="text-[11px] text-zinc-400">Tareas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Operational Breakdown when "Operación" tab is selected */}
      {activeTab === 'operations' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
            <h2 className="text-base font-semibold text-white">Clientes por estado</h2>
            <div className="mt-4 space-y-3 text-sm">
              {data.customersByStatus.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <Badge variant="neutral">{item.status}</Badge>
                  <span className="font-semibold text-white tabular-nums">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
            <h2 className="text-base font-semibold text-white">Tareas por estado</h2>
            <div className="mt-4 space-y-3 text-sm">
              {data.tasksByStatus.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <Badge variant="neutral">{item.status}</Badge>
                  <span className="font-semibold text-white tabular-nums">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Full-Width Performance Chart (Helios Portfolio Performance) */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <TrendingUpIcon className="h-5 w-5 text-[#d9b2c9]" />
            <h2 className="text-base font-semibold text-white">
              Rendimiento Comercial del Pipeline
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {(['1D', '1W', '1M', '6M', '1Y'] as const).map((range) => {
              const selected = timeRange === range;
              return (
                <button
                  key={range}
                  type="button"
                  onClick={() => setTimeRange(range)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs transition-all ${
                    selected
                      ? 'bg-[#d9b2c9]/25 font-semibold text-white ring-1 ring-[#d9b2c9]/45'
                      : 'border border-white/10 text-zinc-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {range}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Smooth Area Chart */}
        <div className="relative mt-6 overflow-x-auto">
          {/* Floating Glassmorphic Tooltip for Active Point */}
          {activePoint && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.10] bg-[#17171d]/95 px-4 py-3 sm:inline-flex">
              <div>
                <p className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                  Etapa: {activePoint.label} ({activePoint.count} deals)
                </p>
                <p className="mt-0.5 text-lg font-semibold text-white tabular-nums">
                  {formatUsd(activePoint.amount)}
                </p>
              </div>
              <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-400">
                {totalCommercialValue > 0
                  ? `${Math.round((activePoint.amount / totalCommercialValue) * 100)}% del total`
                  : '0%'}
              </span>
            </div>
          )}

          <svg
            viewBox="0 0 900 236"
            className="h-60 w-full min-w-[540px]"
            aria-label="Gráfica de rendimiento del pipeline comercial"
          >
            <defs>
              <linearGradient id="helios-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d9b2c9" stopOpacity="0.34" />
                <stop offset="65%" stopColor="#8f6d82" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#101014" stopOpacity="0" />
              </linearGradient>
              <filter id="helios-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal grid lines & Y labels */}
            {[0, 0.33, 0.66, 1].map((ratio) => {
              const y = Math.round(186 - ratio * 142);
              const val = Math.round(maxChartAmount * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1="52"
                    y1={y}
                    x2="860"
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 5"
                  />
                  <text
                    x="44"
                    y={y + 4}
                    textAnchor="end"
                    className="fill-zinc-500 font-mono text-[10px]"
                  >
                    {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
                  </text>
                </g>
              );
            })}

            {/* Area & smooth curve */}
            {smoothAreaPath && <path d={smoothAreaPath} fill="url(#helios-area-fill)" />}
            {smoothLinePath && (
              <path
                d={smoothLinePath}
                fill="none"
                stroke="#d9b2c9"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            )}

            {/* Vertical dashed line for selected node */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={activePoint.y}
                x2={activePoint.x}
                y2="206"
                stroke="rgba(217,178,201,0.45)"
                strokeDasharray="4 4"
              />
            )}

            {/* Interactive nodes + X axis labels */}
            {chartPoints.map((pt, idx) => {
              const isSelected = idx === safeSelectedIdx;
              return (
                <g
                  key={pt.stage}
                  onClick={() => setSelectedPointIndex(idx)}
                  onMouseEnter={() => setSelectedPointIndex(idx)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                  {isSelected ? (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="6"
                      fill="#f5d9ea"
                      stroke="#101014"
                      strokeWidth="2.5"
                      filter="url(#helios-glow)"
                    />
                  ) : (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.5"
                      fill="#d9b2c9"
                      fillOpacity="0.65"
                      stroke="#101014"
                      strokeWidth="1.5"
                    />
                  )}
                  <text
                    x={pt.x}
                    y="226"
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
    </div>
  );
}
