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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Resumen Administrativo</h1>
        <p className="mt-1 text-sm text-slate-500">
          Indicadores en vivo de usuarios, cartera de clientes, pipeline comercial y auditoría.
        </p>
      </div>

      <section
        aria-label="KPIs ejecutivos"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Usuarios activos"
          value={data.kpis.activeUsers}
          helperText={`${data.kpis.activeEmployees} empleados activos`}
          icon={<UsersIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Clientes registrados"
          value={data.kpis.totalCustomers}
          helperText="Cartera total activa"
          icon={<BuildingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Pipeline abierto"
          value={formatUsd(data.kpis.openPipelineAmount)}
          helperText={`Ganado: ${formatUsd(data.kpis.wonAmount)}`}
          icon={<TrendingUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Auditoría (24h)"
          value={data.kpis.auditEventsLast24h}
          helperText={`${data.kpis.pendingTasks} tareas abiertas`}
          icon={<ShieldIcon className="h-5 w-5" />}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Pipeline por etapa"
            description="Distribución de oportunidades activas y cerradas."
            action={
              <Link
                to="/admin/sales"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Ver ventas →
              </Link>
            }
          />
          <div className="mt-5 space-y-3.5">
            {data.opportunitiesByStage.map((item) => {
              const widthPercent = Math.round((item.totalAmount / maxStageAmount) * 100);
              return (
                <div key={item.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {item.stage} ({item.count})
                    </span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {formatUsd(item.totalAmount)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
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
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Ver auditoría →
              </Link>
            }
          />
          <div className="mt-4 divide-y divide-slate-100">
            {data.recentAuditLogs.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">Sin eventos recientes.</p>
            ) : (
              data.recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <Badge variant="neutral">{log.action}</Badge>
                    <p className="mt-1 truncate text-slate-600">
                      {log.entityType} · {log.actorEmail ?? 'Sistema'}
                    </p>
                  </div>
                  <span className="shrink-0 text-slate-400 tabular-nums">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <CheckSquareIcon className="h-4 w-4 text-blue-600" />
              Gestionar tareas
            </Link>
          }
        />
      </Card>
    </div>
  );
}
