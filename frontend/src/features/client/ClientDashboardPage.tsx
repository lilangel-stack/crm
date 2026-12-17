import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Card, CardHeader, EmptyState, LoadingState, StatCard } from '../../components/ui';
import { ActivityIcon, BellIcon, UserCircleIcon } from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { reportsService } from '../../services/reports.service';
import type { ClientDashboardData } from '../../types/insights.types';

export function ClientDashboardPage() {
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
          <h1 className="text-2xl font-semibold tracking-tight text-white">Portal de Cliente</h1>
          <p className="mt-1 text-sm text-zinc-400">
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

      <section aria-label="Resumen personal" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Ejecutivo asignado"
          value={data.account.assignedExecutive?.name ?? 'Sin asignar'}
          helperText={data.account.assignedExecutive?.email ?? 'Contacto en asignación'}
          icon={<UserCircleIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Actividades visibles"
          value={data.kpis.visibleActivitiesCount}
          icon={<ActivityIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Notificaciones sin leer"
          value={data.kpis.unreadNotificationsCount}
          icon={<BellIcon className="h-4 w-4" />}
        />
      </section>

      <Card>
        <CardHeader
          title="Últimas interacciones compartidas"
          description="Solo se muestran las actividades visibles para tu cuenta."
          action={
            <Link
              to="/client/activities"
              className="text-xs font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Ver historial →
            </Link>
          }
        />

        {data.recentActivities.length === 0 ? (
          <div className="mt-4">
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
