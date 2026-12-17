import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Card, CardHeader, LoadingState, StatCard } from '../../components/ui';
import {
  BuildingIcon,
  CheckSquareIcon,
  ShieldIcon,
  TrendingUpIcon,
  UsersIcon,
} from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { AdminDashboardData } from '../../types/insights.types';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AdminDashboardPage() {
  const { notify } = useToast();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void reportsService
      .getAdminDashboard()
      .then(setData)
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

  const maxStageAmount = Math.max(1, ...data.opportunitiesByStage.map((s) => s.totalAmount));
  const chartPoints = data.opportunitiesByStage.map((item, idx) => {
    const x =
      data.opportunitiesByStage.length > 1
        ? (idx / (data.opportunitiesByStage.length - 1)) * 560 + 20
        : 300;
    const y = 148 - Math.round((item.totalAmount / maxStageAmount) * 110);
    return { x, y, ...item };
  });
  const polylinePath = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    chartPoints.length > 1
      ? `M ${chartPoints[0].x},160 L ${chartPoints.map((p) => `${p.x},${p.y}`).join(' L ')} L ${chartPoints[chartPoints.length - 1].x},160 Z`
      : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Resumen Administrativo
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Indicadores en vivo de usuarios, cartera de clientes, pipeline comercial y auditoría.
          </p>
        </div>
        <Badge variant="success" dot>
          Sistema en línea
        </Badge>
      </div>

      <section
        aria-label="KPIs ejecutivos"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Usuarios activos"
          value={data.kpis.activeUsers}
          helperText={`${data.kpis.activeEmployees} empleados activos`}
          trend={{ value: 'Activos', positive: true }}
          icon={<UsersIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Clientes registrados"
          value={data.kpis.totalCustomers}
          helperText="Cartera total activa"
          icon={<BuildingIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Pipeline abierto"
          value={formatUsd(data.kpis.openPipelineAmount)}
          helperText={`Ganado: ${formatUsd(data.kpis.wonAmount)}`}
          trend={{ value: 'Comercial', positive: true }}
          icon={<TrendingUpIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Auditoría (24h)"
          value={data.kpis.auditEventsLast24h}
          helperText={`${data.kpis.pendingTasks} tareas abiertas`}
          icon={<ShieldIcon className="h-4 w-4" />}
        />
      </section>

      {/* Monochrome Pipeline Curve Card inspired by reference 2 */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-zinc-400">Valor comercial del pipeline</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {formatUsd(data.kpis.openPipelineAmount + data.kpis.wonAmount)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success" dot>
              Ganado: {formatUsd(data.kpis.wonAmount)}
            </Badge>
            <Link
              to="/admin/reports"
              className="rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              Ver reportes →
            </Link>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0c0c0e] p-4">
          <svg
            viewBox="0 0 600 185"
            className="h-44 w-full"
            aria-label="Curva de pipeline por etapa"
          >
            <defs>
              <linearGradient id="obsidian-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[40, 80, 120, 160].map((y) => (
              <line
                key={y}
                x1="12"
                y1={y}
                x2="588"
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 4"
              />
            ))}
            {areaPath && <path d={areaPath} fill="url(#obsidian-area)" />}
            {polylinePath && (
              <polyline
                fill="none"
                stroke="#f4f4f5"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePath}
              />
            )}
            {chartPoints.map((p) => (
              <g key={p.stage}>
                <circle cx={p.x} cy={p.y} r="3.5" fill="#ffffff" stroke="#0c0c0e" strokeWidth="2" />
                <text
                  x={p.x}
                  y="178"
                  textAnchor="middle"
                  className="fill-zinc-500 text-[10px] font-medium"
                >
                  {p.stage}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Pipeline por etapa"
            description="Distribución de oportunidades activas y cerradas."
            action={
              <Link
                to="/admin/sales"
                className="text-xs font-medium text-zinc-300 transition-colors hover:text-white"
              >
                Ver ventas →
              </Link>
            }
          />
          <div className="mt-5 space-y-4">
            {data.opportunitiesByStage.map((item) => {
              const widthPercent = Math.round((item.totalAmount / maxStageAmount) * 100);
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-300">
                      {item.stage} <span className="text-zinc-500">({item.count})</span>
                    </span>
                    <span className="font-semibold text-white tabular-nums">
                      {formatUsd(item.totalAmount)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{ width: `${Math.max(item.count > 0 ? 6 : 0, widthPercent)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Actividad reciente de auditoría"
            description="Últimos eventos de seguridad y operaciones administrativas."
            action={
              <Link
                to="/admin/audit"
                className="text-xs font-medium text-zinc-300 transition-colors hover:text-white"
              >
                Ver auditoría →
              </Link>
            }
          />
          <div className="mt-4 divide-y divide-white/[0.06]">
            {data.recentAuditLogs.length === 0 ? (
              <p className="py-6 text-sm text-zinc-500">Sin eventos recientes.</p>
            ) : (
              data.recentAuditLogs.map((log) => (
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
                  <span className="shrink-0 text-zinc-500 tabular-nums">
                    {new Date(log.createdAt).toLocaleTimeString('es-CO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Seguimiento operativo"
          description={`Actualmente hay ${data.kpis.pendingTasks} tareas pendientes o en progreso en toda la plataforma.`}
          action={
            <Link
              to="/admin/tasks"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <CheckSquareIcon className="h-4 w-4 text-zinc-300" />
              Gestionar tareas
            </Link>
          }
        />
      </Card>
    </div>
  );
}
