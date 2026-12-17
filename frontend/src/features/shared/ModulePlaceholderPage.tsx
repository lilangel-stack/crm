import { Badge, Card, EmptyState } from '../../components/ui';

export interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  phase: string;
}

export function ModulePlaceholderPage({ title, description, phase }: ModulePlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        <Badge variant="info">{phase}</Badge>
      </div>

      <Card>
        <EmptyState
          title={`Módulo "${title}" preparado en la arquitectura`}
          description={`Esta vista utilizará los componentes reutilizables de la Fase 3 y se conectará con su API REST y permisos RBAC en ${phase}.`}
        />
      </Card>
    </div>
  );
}
