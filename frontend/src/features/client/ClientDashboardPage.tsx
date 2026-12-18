import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/providers/useAuth';
import { useToast } from '../../components/feedback/useToast';
import { Badge, EmptyState, LoadingState } from '../../components/ui';
import { ActivityIcon, ArrowRightIcon, BellIcon, UserCircleIcon } from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { ClientDashboardData } from '../../types/insights.types';

export function ClientDashboardPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [data, setData] = useState<ClientDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void reportsService
      .getClientDashboard()
      .then(setData)
      .catch((err) => {
        notify({
          title: 'Error cargando tu portal',
          description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [notify]);

  if (loading || !data) {
    return <LoadingState message="Cargando tu resumen de cliente..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Portal de Cliente
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Hola, <span className="text-[#d9b2c9]">{user?.firstName ?? 'Cliente'}</span> ·{' '}
            {data.account.companyName
              ? `Cuenta empresarial: ${data.account.companyName}`
              : 'Resumen privado asociado exclusivamente a tu cuenta.'}
          </p>
        </div>
        {data.account.customerStatus && (
          <Badge variant="success" dot>
            Estado: {data.account.customerStatus}
          </Badge>
        )}
      </div>

      <section aria-label="Resumen personal" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-14 h-36 w-36 rounded-full bg-[#d9b2c9]/22 blur-3xl"
          />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Ejecutivo asignado</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d9b2c9]/12 text-[#e7c7da]">
              <UserCircleIcon className="h-5 w-5" />
            </span>
          </div>
          <p className="relative z-10 mt-4 text-xl font-semibold text-white">
            {data.account.assignedExecutive?.name ?? 'Sin asignar'}
          </p>
          <p className="relative z-10 mt-1 text-xs text-zinc-400">
            {data.account.assignedExecutive?.email ?? 'Contacto en asignación'}
          </p>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Actividades visibles</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d9b2c9]/12 text-[#e7c7da]">
              <ActivityIcon className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold text-white tabular-nums">
            {data.kpis.visibleActivitiesCount}
          </p>
          <p className="mt-1 text-xs text-emerald-400">Compartidas contigo</p>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Notificaciones sin leer</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d9b2c9]/12 text-[#e7c7da]">
              <BellIcon className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold text-white tabular-nums">
            {data.kpis.unreadNotificationsCount}
          </p>
          <Link
            to="/client/notifications"
            className="mt-1 inline-flex items-center gap-1 text-xs text-[#d9b2c9] hover:text-white"
          >
            Abrir bandeja →
          </Link>
        </div>
      </section>

      <div className="rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Últimas interacciones compartidas
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Solo se muestran las actividades visibles para tu cuenta.
            </p>
          </div>
          <Link
            to="/client/activities"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            Ver historial
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data.recentActivities.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              title="Sin actividades recientes"
              description="Cuando tu ejecutivo registre reuniones o avances visibles aparecerán aquí."
            />
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/[0.06]">
            {data.recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{act.type}</Badge>
                    <span className="font-medium text-zinc-100">{act.subject}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">Ejecutivo: {act.performedByName}</p>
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
