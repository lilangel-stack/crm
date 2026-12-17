import { Badge, Card, EmptyState, StatCard } from '../../components/ui';
import {
  ActivityIcon,
  BuildingIcon,
  CheckSquareIcon,
  TrendingUpIcon,
} from '../../components/ui/Icons';

export function EmployeeDashboardShellPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Panel de Empleado (Base Visual)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Espacio operativo para clientes asignados, oportunidades comerciales y tareas diarias.
          </p>
        </div>
        <Badge variant="success">Layout Empleado listo</Badge>
      </div>

      <section
        aria-label="Indicadores operativos"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Clientes asignados"
          value="—"
          helperText="Conexión en Fase 6"
          icon={<BuildingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Oportunidades activas"
          value="—"
          helperText="Conexión en Fase 7"
          icon={<TrendingUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Tareas pendientes"
          value="—"
          helperText="Conexión en Fase 7"
          icon={<CheckSquareIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Actividades recientes"
          value="—"
          helperText="Conexión en Fase 7"
          icon={<ActivityIcon className="h-5 w-5" />}
        />
      </section>

      <Card>
        <EmptyState
          title="Seguimiento comercial listo para integración"
          description="A partir de las Fases 6 y 7 este panel mostrará exclusivamente los clientes asignados a tu cuenta y tus tareas operativas."
        />
      </Card>
    </div>
  );
}
