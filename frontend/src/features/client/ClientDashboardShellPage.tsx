import { Badge, Card, EmptyState, StatCard } from '../../components/ui';
import { ActivityIcon, BellIcon, ShieldIcon, UserCircleIcon } from '../../components/ui/Icons';

export function ClientDashboardShellPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Portal de Cliente (Base Visual)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Acceso privado restringido a tu perfil, historial de actividades visibles y
            notificaciones personales.
          </p>
        </div>
        <Badge variant="neutral">Layout Cliente listo</Badge>
      </div>

      <section aria-label="Resumen del cliente" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Estado de cuenta"
          value="—"
          helperText="Disponible en Fase 4"
          icon={<UserCircleIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Actividades visibles"
          value="—"
          helperText="Disponible en Fase 7"
          icon={<ActivityIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Notificaciones sin leer"
          value="—"
          helperText="Disponible en Fase 8"
          icon={<BellIcon className="h-5 w-5" />}
        />
      </section>

      <Card>
        <EmptyState
          icon={<ShieldIcon className="h-6 w-6" />}
          title="Aislamiento estricto por cuenta"
          description="Cuando se conecte la autenticación en Fase 4, cada cliente únicamente podrá consultar los recursos asociados a su propio usuario."
        />
      </Card>
    </div>
  );
}
