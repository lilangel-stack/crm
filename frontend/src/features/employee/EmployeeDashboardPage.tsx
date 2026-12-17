import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Card, CardHeader, EmptyState, LoadingState, StatCard } from '../../components/ui';
import {
  ActivityIcon,
  BuildingIcon,
  CheckSquareIcon,
  TrendingUpIcon,
} from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { EmployeeDashboardData } from '../../types/insights.types';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function EmployeeDashboardPage() {
  const { notify } = useToast();
  const [data, setData] = useState<EmployeeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void reportsService
      .getEmployeeDashboard()
      .then(setData)
      .catch((err) => {
        notify({
          title: 'Error cargando dashboard comercial',
          description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading || !data) {
    return <LoadingState message="Cargando indicadores de tu cartera..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Panel de Empleado</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Resumen en tiempo real de tus clientes asignados, oportunidades abiertas y tareas.
        </p>
      </div>

      <section
        aria-label="Indicadores operativos"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Clientes asignados"
          value={data.kpis.assignedCustomers}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Oportunidades abiertas"
          value={data.kpis.openOpportunities}
          helperText={`Pipeline: ${formatUsd(data.kpis.openPipelineAmount)}`}
          icon={<TrendingUpIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Ventas ganadas"
          value={formatUsd(data.kpis.wonAmount)}
          trend={{ value: 'Ganado', positive: true }}
          icon={<TrendingUpIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Tareas pendientes"
          value={data.kpis.pendingTasks}
          icon={<CheckSquareIcon className="h-4 w-4" />}
        />
      </section>

      <Card>
        <CardHeader
          title="Interacciones recientes en tu cartera"
          description="Últimas actividades registradas en tus clientes asignados."
          action={
            <Link
              to="/employee/activities"
              className="text-xs font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Ver todas →
            </Link>
          }
        />

        {data.recentActivities.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<ActivityIcon className="h-6 w-6" />}
              title="Aún no hay actividades recientes"
              description="Registra llamadas, correos o reuniones desde la sección de Actividades."
            />
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/[0.06]">
            {data.recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{act.type}</Badge>
                    <span className="font-medium text-zinc-100">{act.subject}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    {act.customerName} · {act.isVisibleToClient ? 'Visible al cliente' : 'Interno'}
                  </p>
                </div>
                <span className="text-xs text-zinc-500 tabular-nums">
                  {new Date(act.occurredAt).toLocaleDateString('es-CO')}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
