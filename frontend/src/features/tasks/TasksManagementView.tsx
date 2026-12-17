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
  type BadgeVariant,
  type DataTableColumn,
} from '../../components/ui';
import { SearchIcon } from '../../components/ui/Icons';
import { customersService } from '../../services/customers.service';
import { ApiClientError } from '../../services/http-client';
import { tasksService } from '../../services/tasks.service';
import type { TaskItem, TaskPriority, TaskStatus } from '../../types/crm.types';
import type { CustomerItem } from '../../types/customer.types';

const taskStatusVariant: Record<TaskStatus, BadgeVariant> = {
  PENDING: 'warning',
  IN_PROGRESS: 'info',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
};

const taskStatusLabel: Record<TaskStatus, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En progreso',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
};

const priorityVariant: Record<TaskPriority, BadgeVariant> = {
  LOW: 'neutral',
  MEDIUM: 'info',
  HIGH: 'warning',
  URGENT: 'danger',
};

export function TasksManagementView({ scopeLabel }: { scopeLabel: string }) {
  const { notify } = useToast();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [customerId, setCustomerId] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await tasksService.listTasks({
        page,
        limit: 10,
        search,
        status: statusFilter,
      });
      setTasks(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando tareas',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, notify]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    void customersService
      .listCustomers({ limit: 100 })
      .then((res) => setCustomers(res.data))
      .catch(() => undefined);
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    try {
      await tasksService.createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        customerId: customerId || undefined,
      });
      setCreateOpen(false);
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setCustomerId('');
      notify({ title: 'Tarea creada', variant: 'success' });
      await loadTasks();
    } catch (err) {
      notify({
        title: 'No se pudo crear la tarea',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (row: TaskItem): Promise<void> => {
    try {
      await tasksService.updateTask(row.id, { status: 'COMPLETED' });
      notify({ title: 'Tarea completada', variant: 'success' });
      await loadTasks();
    } catch (err) {
      notify({
        title: 'No se pudo actualizar la tarea',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    }
  };

  const columns: DataTableColumn<TaskItem>[] = [
    {
      key: 'title',
      header: 'Tarea',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-100">{row.title}</p>
          <p className="text-xs text-zinc-400">
            Responsable: {row.assignedToName}
            {row.customerName ? ` · Cliente: ${row.customerName}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Prioridad',
      render: (row) => <Badge variant={priorityVariant[row.priority]}>{row.priority}</Badge>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge variant={taskStatusVariant[row.status]} dot>
          {taskStatusLabel[row.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) =>
        row.status !== 'COMPLETED' && row.status !== 'CANCELLED' ? (
          <Button variant="outline" size="sm" onClick={() => void handleComplete(row)}>
            Completar
          </Button>
        ) : (
          <span className="text-xs text-zinc-500">Finalizada</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Tareas Operativas</h1>
          <p className="mt-1 text-sm text-zinc-400">{scopeLabel}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Nueva tarea</Button>
      </div>

      <DataTable
        columns={columns}
        data={tasks}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="Sin tareas pendientes"
        emptyDescription="Crea una tarea de seguimiento comercial o ajusta los filtros."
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
                placeholder="Buscar tarea..."
                aria-label="Buscar tareas"
                className="w-full rounded-lg border border-white/[0.10] bg-[#161619] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:ring-2 focus:ring-white/10 focus:outline-none"
              />
            </div>

            <Select
              aria-label="Filtrar tareas por estado"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as TaskStatus | '');
                setPage(1);
              }}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'PENDING', label: 'Pendientes' },
                { value: 'IN_PROGRESS', label: 'En progreso' },
                { value: 'COMPLETED', label: 'Completadas' },
                { value: 'CANCELLED', label: 'Canceladas' },
              ]}
            />
          </>
        }
        pagination={{ page, totalPages, total, onPageChange: setPage }}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nueva tarea"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="create-task-form" loading={saving}>
              Crear tarea
            </Button>
          </>
        }
      >
        <form id="create-task-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
          <Input label="Título" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <Select
            label="Prioridad"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            options={[
              { value: 'LOW', label: 'Baja' },
              { value: 'MEDIUM', label: 'Media' },
              { value: 'HIGH', label: 'Alta' },
              { value: 'URGENT', label: 'Urgente' },
            ]}
          />
          <Select
            label="Cliente asociado (opcional)"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            options={[
              { value: '', label: 'Sin cliente vinculado' },
              ...customers.map((c) => ({
                value: c.id,
                label: c.companyName ?? `${c.firstName} ${c.lastName}`,
              })),
            ]}
          />
          <Textarea
            label="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
