import { useEffect, useState } from 'react';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Card, CardHeader, LoadingState, StatCard } from '../../components/ui';
import {
  BarChartIcon,
  BuildingIcon,
  CheckCircleIcon,
  TrendingUpIcon,
} from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { ReportsOverviewData } from '../../types/insights.types';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ReportsOverviewPage() {
  const { notify } = useToast();
  const [data, setData] = useState<ReportsOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void reportsService
      .getReportsOverview()
      .then(setData)
      .catch((err) => {
        notify({
          title: 'Error cargando reportes',
          description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading || !data) {
    return <LoadingState message="Generando reporte comercial y operativo..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Reportes y Estadísticas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {data.scope === 'global'
              ? 'Consolidado global de cartera, ventas y desempeño operativo.'
              : 'Indicadores consolidados de tu cartera comercial asignada.'}
          </p>
        </div>
        <Badge variant="info">
          {data.scope === 'global' ? 'Alcance Global' : 'Alcance Cartera'}
        </Badge>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total clientes"
          value={data.totalCustomers}
          icon={<BuildingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Pipeline abierto"
          value={formatUsd(data.openPipelineAmount)}
          helperText={`${data.totalOpportunities} oportunidades totales`}
          icon={<TrendingUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Ingresos ganados"
          value={formatUsd(data.wonAmount)}
          icon={<CheckCircleIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Tasa de conversión"
          value={`${data.conversionRatePercent}%`}
          helperText="Ganadas sobre cerradas"
          icon={<BarChartIcon className="h-5 w-5" />}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Oportunidades por etapa" />
          <div className="mt-4 space-y-2.5 text-sm">
            {data.opportunitiesByStage.map((item) => (
              <div key={item.stage} className="flex items-center justify-between">
                <span className="text-slate-600">{item.stage}</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {item.count} · {formatUsd(item.totalAmount)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Clientes por estado" />
          <div className="mt-4 space-y-2.5 text-sm">
            {data.customersByStatus.length === 0 ? (
              <p className="text-slate-500">Sin clientes.</p>
            ) : (
              data.customersByStatus.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <Badge variant="neutral">{item.status}</Badge>
                  <span className="font-semibold text-slate-900 tabular-nums">{item.count}</span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Tareas por estado" />
          <div className="mt-4 space-y-2.5 text-sm">
            {data.tasksByStatus.length === 0 ? (
              <p className="text-slate-500">Sin tareas registradas.</p>
            ) : (
              data.tasksByStatus.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <Badge variant="neutral">{item.status}</Badge>
                  <span className="font-semibold text-slate-900 tabular-nums">{item.count}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
