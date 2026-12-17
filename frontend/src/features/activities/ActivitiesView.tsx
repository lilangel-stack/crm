import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import {
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  Select,
  Textarea,
  type DataTableColumn,
} from '../../components/ui';
import { SearchIcon } from '../../components/ui/Icons';
import { activitiesService } from '../../services/activities.service';
import { customersService } from '../../services/customers.service';
import { ApiClientError } from '../../services/http-client';
import type { ActivityItem, ActivityType } from '../../types/crm.types';
import type { CustomerItem } from '../../types/customer.types';

const activityTypeLabel: Record<ActivityType, string> = {
  CALL: 'Llamada',
  EMAIL: 'Correo',
  MEETING: 'Reunión',
  NOTE: 'Nota',
  STATUS_CHANGE: 'Cambio de estado',
};

export interface ActivitiesViewProps {
  mode: 'admin' | 'employee' | 'client';
}

export function ActivitiesView({ mode }: ActivitiesViewProps) {
  const { notify } = useToast();
  const canCreate = mode !== 'client';

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ActivityType | ''>('');

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [type, setType] = useState<ActivityType>('CALL');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [isVisibleToClient, setIsVisibleToClient] = useState(false);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const res = await activitiesService.listActivities({
        page,
        limit: 10,
        search,
        type: typeFilter,
      });
      setActivities(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando actividades',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, notify]);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  useEffect(() => {
    if (!canCreate) return;
    void customersService
      .listCustomers({ limit: 100 })
      .then((res) => setCustomers(res.data))
      .catch(() => undefined);
  }, [canCreate]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    try {
      await activitiesService.createActivity({
        type,
        subject: subject.trim(),
        description: description.trim() || undefined,
        customerId,
        isVisibleToClient,
      });
      setCreateOpen(false);
      setSubject('');
      setDescription('');
      setIsVisibleToClient(false);
      notify({ title: 'Actividad registrada', variant: 'success' });
      await loadActivities();
    } catch (err) {
      notify({
        title: 'No se pudo registrar la actividad',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const columns: DataTableColumn<ActivityItem>[] = [
    {
      key: 'type',
      header: 'Tipo',
      render: (row) => <Badge variant="info">{activityTypeLabel[row.type]}</Badge>,
    },
    {
      key: 'subject',
      header: 'Interacción',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-100">{row.subject}</p>
          {row.description && <p className="mt-0.5 text-xs text-zinc-400">{row.description}</p>}
        </div>
      ),
    },
    ...(canCreate
      ? ([
          {
            key: 'customer',
            header: 'Cliente / Responsable',
            render: (row: ActivityItem) => (
              <div>
                <p className="text-zinc-100">{row.customerName}</p>
                <p className="text-xs text-zinc-400">Por {row.performedByName}</p>
              </div>
            ),
          },
          {
            key: 'visibility',
            header: 'Visibilidad',
            render: (row: ActivityItem) =>
              row.isVisibleToClient ? (
                <Badge variant="success">Visible al cliente</Badge>
              ) : (
                <Badge variant="neutral">Solo interno</Badge>
              ),
          },
        ] satisfies DataTableColumn<ActivityItem>[])
      : [
          {
            key: 'performedBy',
            header: 'Ejecutivo',
            render: (row: ActivityItem) => (
              <span className="text-zinc-300">{row.performedByName}</span>
            ),
          },
        ]),
    {
      key: 'date',
      header: 'Fecha',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-zinc-400 tabular-nums">
          {new Date(row.occurredAt).toLocaleDateString('es-CO')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {mode === 'client' ? 'Historial de Actividades' : 'Actividades e Interacciones'}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {mode === 'client'
              ? 'Interacciones visibles compartidas por tu equipo comercial.'
              : 'Registro cronológico de llamadas, correos, reuniones y notas con visibilidad controlada.'}
          </p>
        </div>
        {canCreate && (
          <Button
            onClick={() => {
              setCustomerId(customers[0]?.id ?? '');
              setCreateOpen(true);
            }}
          >
            Registrar actividad
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={activities}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="Sin actividades registradas"
        emptyDescription="Aún no existen interacciones que coincidan con tus filtros."
        toolbar={
          <>
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar asunto o detalle..."
                aria-label="Buscar actividades"
                className="w-full rounded-lg border border-white/[0.10] bg-[#161619] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:ring-2 focus:ring-white/10 focus:outline-none"
              />
            </div>

            <Select
              aria-label="Filtrar por tipo de actividad"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as ActivityType | '');
                setPage(1);
              }}
              options={[
                { value: '', label: 'Todos los tipos' },
                { value: 'CALL', label: 'Llamada' },
                { value: 'EMAIL', label: 'Correo' },
                { value: 'MEETING', label: 'Reunión' },
                { value: 'NOTE', label: 'Nota' },
                { value: 'STATUS_CHANGE', label: 'Cambio de estado' },
              ]}
            />
          </>
        }
        pagination={{ page, totalPages, total, onPageChange: setPage }}
      />

      {canCreate && (
        <Modal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          title="Registrar actividad"
          footer={
            <>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" form="create-activity-form" loading={saving}>
                Guardar actividad
              </Button>
            </>
          }
        >
          <form
            id="create-activity-form"
            onSubmit={(e) => void handleCreate(e)}
            className="space-y-4"
          >
            <Select
              label="Cliente"
              placeholder="Selecciona un cliente..."
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              options={customers.map((c) => ({
                value: c.id,
                label: c.companyName ?? `${c.firstName} ${c.lastName}`,
              }))}
            />
            <Select
              label="Tipo"
              value={type}
              onChange={(e) => setType(e.target.value as ActivityType)}
              options={[
                { value: 'CALL', label: 'Llamada' },
                { value: 'EMAIL', label: 'Correo' },
                { value: 'MEETING', label: 'Reunión' },
                { value: 'NOTE', label: 'Nota' },
                { value: 'STATUS_CHANGE', label: 'Cambio de estado' },
              ]}
            />
            <Input
              label="Asunto"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <Textarea
              label="Detalle"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={isVisibleToClient}
                onChange={(e) => setIsVisibleToClient(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-zinc-900 accent-white"
              />
              <span>Visible para el cliente en su portal</span>
            </label>
          </form>
        </Modal>
      )}
    </div>
  );
}
