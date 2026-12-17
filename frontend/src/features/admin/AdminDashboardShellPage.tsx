import { useMemo, useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
  Input,
  Modal,
  Select,
  StatCard,
  Textarea,
  type DataTableColumn,
} from '../../components/ui';
import {
  BuildingIcon,
  CheckSquareIcon,
  SearchIcon,
  ShieldIcon,
  TrendingUpIcon,
  UsersIcon,
} from '../../components/ui/Icons';

interface SampleModuleRow {
  id: string;
  moduleName: string;
  phase: string;
  accessScope: string;
  status: 'ready' | 'planned';
}

const sampleModules: SampleModuleRow[] = [
  {
    id: 'health',
    moduleName: 'Infraestructura y Salud API',
    phase: 'Fase 2',
    accessScope: 'Público (/api/v1/health)',
    status: 'ready',
  },
  {
    id: 'ui-foundation',
    moduleName: 'Base visual y Layouts por rol',
    phase: 'Fase 3',
    accessScope: 'Público / Admin / Empleado / Cliente',
    status: 'ready',
  },
  {
    id: 'auth-rbac',
    moduleName: 'Autenticación, RBAC y Auditoría base',
    phase: 'Fase 4',
    accessScope: 'Todos los roles (validado en backend)',
    status: 'planned',
  },
  {
    id: 'users-employees',
    moduleName: 'Usuarios, Empleados y Configuración',
    phase: 'Fase 5',
    accessScope: 'ADMIN (gestión global)',
    status: 'planned',
  },
  {
    id: 'customers',
    moduleName: 'Clientes y Asignaciones',
    phase: 'Fase 6',
    accessScope: 'ADMIN / EMPLOYEE asignados / CLIENT propio',
    status: 'planned',
  },
  {
    id: 'sales-tasks',
    moduleName: 'Ventas, Tareas y Actividades',
    phase: 'Fase 7',
    accessScope: 'ADMIN / EMPLOYEE / CLIENT (visibles)',
    status: 'planned',
  },
];

export function AdminDashboardShellPage() {
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'planned'>('all');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  const [sampleName, setSampleName] = useState('');
  const [sampleRole, setSampleRole] = useState('ADMIN');
  const [sampleNotes, setSampleNotes] = useState('');

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sampleModules.filter((row) => {
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      const matchesQuery =
        query.length === 0 ||
        row.moduleName.toLowerCase().includes(query) ||
        row.phase.toLowerCase().includes(query) ||
        row.accessScope.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [search, statusFilter]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const columns: DataTableColumn<SampleModuleRow>[] = [
    {
      key: 'moduleName',
      header: 'Módulo / Capacidad',
      render: (row) => <span className="font-medium text-slate-900">{row.moduleName}</span>,
    },
    {
      key: 'phase',
      header: 'Fase',
      render: (row) => <Badge variant="neutral">{row.phase}</Badge>,
    },
    {
      key: 'accessScope',
      header: 'Alcance previsto',
      render: (row) => <span className="text-slate-600">{row.accessScope}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      align: 'right',
      render: (row) =>
        row.status === 'ready' ? (
          <Badge variant="success" dot>
            Implementado
          </Badge>
        ) : (
          <Badge variant="warning" dot>
            Planificado
          </Badge>
        ),
    },
  ];

  const handleModalSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setModalOpen(false);
    setSampleName('');
    setSampleNotes('');
    notify({
      title: 'Formulario validado (base UI)',
      description: `Se probó el modal reutilizable para el perfil ${sampleRole}.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Resumen Administrativo (Base Visual)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Componentes reutilizables del sistema: tarjetas KPI, tabla con filtros, modal,
            formularios, carga, estado vacío y notificaciones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={() => setPreviewLoading((prev) => !prev)}>
            {previewLoading ? 'Ocultar carga' : 'Probar estado carga'}
          </Button>
          <Button onClick={() => setModalOpen(true)}>Probar modal y formulario</Button>
        </div>
      </div>

      {/* KPI StatCards */}
      <section
        aria-label="Tarjetas estadísticas base"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Usuarios activos"
          value="—"
          helperText="Disponible en Fase 5"
          icon={<UsersIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Clientes registrados"
          value="—"
          helperText="Disponible en Fase 6"
          icon={<BuildingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Pipeline abierto"
          value="—"
          helperText="Disponible en Fase 7"
          icon={<TrendingUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Eventos de auditoría"
          value="—"
          helperText="Disponible en Fase 4"
          icon={<ShieldIcon className="h-5 w-5" />}
        />
      </section>

      {/* Reusable DataTable demonstration */}
      <DataTable
        columns={columns}
        data={paginatedRows}
        rowKey={(row) => row.id}
        loading={previewLoading}
        emptyTitle="Sin módulos para ese filtro"
        emptyDescription="Limpia la búsqueda o cambia el estado para volver a visualizar los módulos del plan."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
            }}
          >
            Restablecer filtros
          </Button>
        }
        toolbar={
          <>
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar módulo o fase..."
                aria-label="Buscar módulo o fase"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'all' | 'ready' | 'planned');
                  setPage(1);
                }}
                options={[
                  { value: 'all', label: 'Todos los estados' },
                  { value: 'ready', label: 'Implementados' },
                  { value: 'planned', label: 'Planificados' },
                ]}
              />
            </div>
          </>
        }
        pagination={{
          page: safePage,
          totalPages,
          total: filteredRows.length,
          onPageChange: setPage,
        }}
      />

      {/* Quick visual notification trigger card */}
      <Card>
        <CardHeader
          title="Notificaciones visuales (Toast)"
          description="Prueba los distintos niveles de retroalimentación visual del sistema."
          action={
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<CheckSquareIcon className="h-4 w-4 text-emerald-600" />}
                onClick={() =>
                  notify({
                    title: 'Operación completada',
                    description: 'Ejemplo de confirmación visual tras guardar un registro.',
                    variant: 'success',
                  })
                }
              >
                Éxito
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  notify({
                    title: 'Atención requerida',
                    description: 'Ejemplo de advertencia antes de realizar una acción sensible.',
                    variant: 'warning',
                  })
                }
              >
                Advertencia
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  notify({
                    title: 'Acción denegada',
                    description: 'Ejemplo de error uniforme proveniente del backend.',
                    variant: 'error',
                  })
                }
              >
                Error
              </Button>
            </div>
          }
        />
      </Card>

      {/* Reusable Modal + Form controls */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal base con formulario reutilizable"
        description="Este patrón se reutilizará para crear usuarios, clientes, oportunidades y tareas."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="ui-demo-form">
              Confirmar prueba
            </Button>
          </>
        }
      >
        <form id="ui-demo-form" onSubmit={handleModalSubmit} className="space-y-4">
          <Input
            label="Nombre de referencia"
            placeholder="Ej. Acme Corp"
            required
            value={sampleName}
            onChange={(e) => setSampleName(e.target.value)}
          />
          <Select
            label="Rol objetivo"
            value={sampleRole}
            onChange={(e) => setSampleRole(e.target.value)}
            options={[
              { value: 'ADMIN', label: 'Administrador' },
              { value: 'EMPLOYEE', label: 'Empleado' },
              { value: 'CLIENT', label: 'Cliente' },
            ]}
          />
          <Textarea
            label="Notas"
            placeholder="Observaciones opcionales..."
            value={sampleNotes}
            onChange={(e) => setSampleNotes(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
