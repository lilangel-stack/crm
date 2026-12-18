import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/useAuth';
import { useToast } from '../../components/feedback/useToast';
import { Badge, EmptyState, LoadingState } from '../../components/ui';
import {
  ActivityIcon,
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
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
  const { user } = useAuth();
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

  const totalPortfolioValue = data.kpis.openPipelineAmount + data.kpis.wonAmount;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Panel de Empleado
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Hola, <span className="text-[#d9b2c9]">{user?.firstName ?? 'Ejecutivo'}</span>. Resumen en
          tiempo real de tus clientes asignados, oportunidades y tareas.
        </p>
      </div>

      {/* Bento Top Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014] p-6 xl:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-16 h-48 w-48 rounded-full bg-[#d9b2c9]/24 blur-3xl"
          />
          <div className="relative z-10 flex items-center justify-between">
            <p className="text-sm font-medium text-zinc-300">Valor de Mi Cartera</p>
            <Badge variant="success" dot>
              En curso
            </Badge>
          </div>
          <p className="relative z-10 mt-5 text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
            {formatUsd(totalPortfolioValue)}
          </p>
          <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
            <span>
              Pipeline:{' '}
              <strong className="text-zinc-100 tabular-nums">
                {formatUsd(data.kpis.openPipelineAmount)}
              </strong>{' '}
              · Ganado:{' '}
              <strong className="text-emerald-400 tabular-nums">
                {formatUsd(data.kpis.wonAmount)}
              </strong>
            </span>
            <Link
              to="/employee/sales"
              className="inline-flex items-center gap-1 rounded-full border border-[#d9b2c9]/35 bg-[#d9b2c9]/15 px-3.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#d9b2c9]/25"
            >
              Ver ventas
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <section
          aria-label="Indicadores operativos"
          className="grid grid-cols-2 gap-4 rounded-3xl border border-white/[0.08] bg-[#101014] p-5 xl:col-span-7 sm:grid-cols-4"
        >
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
            <p className="text-2xl font-semibold text-white tabular-nums">
              {data.kpis.assignedCustomers}
            </p>
            <div className="mt-4 space-y-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                <BuildingIcon className="h-4 w-4" />
              </span>
              <p className="text-xs text-zinc-400">Clientes asignados</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
            <p className="text-2xl font-semibold text-white tabular-nums">
              {data.kpis.openOpportunities}
            </p>
            <div className="mt-4 space-y-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                <TrendingUpIcon className="h-4 w-4" />
              </span>
              <p className="text-xs text-zinc-400">Oportunidades</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
            <p className="text-xl font-semibold text-emerald-400 tabular-nums">
              {formatUsd(data.kpis.wonAmount)}
            </p>
            <div className="mt-4 space-y-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <CheckCircleIcon className="h-4 w-4" />
              </span>
              <p className="text-xs text-zinc-400">Ventas ganadas</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#16161b] p-4 transition-colors hover:border-[#d9b2c9]/30">
            <p className="text-2xl font-semibold text-white tabular-nums">
              {data.kpis.pendingTasks}
            </p>
            <div className="mt-4 space-y-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d9b2c9]/10 text-[#e7c7da]">
                <CheckSquareIcon className="h-4 w-4" />
              </span>
              <p className="text-xs text-zinc-400">Tareas pendientes</p>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Activities Card */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Interacciones recientes en tu cartera
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Últimas actividades registradas en tus clientes asignados.
            </p>
          </div>
          <Link
            to="/employee/activities"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            Ver todas
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data.recentActivities.length === 0 ? (
          <div className="mt-5">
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
                <span className="font-mono text-xs text-zinc-500 tabular-nums">
                  {new Date(act.occurredAt).toLocaleDateString('es-CO')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
