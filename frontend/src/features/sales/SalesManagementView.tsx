import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import {
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  Select,
  StatCard,
  Textarea,
  type BadgeVariant,
  type DataTableColumn,
} from '../../components/ui';
import { CheckCircleIcon, SearchIcon, TrendingUpIcon } from '../../components/ui/Icons';
import { customersService } from '../../services/customers.service';
import { ApiClientError } from '../../services/http-client';
import { salesService } from '../../services/sales.service';
import type { OpportunityItem, OpportunityStage } from '../../types/crm.types';
import type { CustomerItem } from '../../types/customer.types';

const stageVariant: Record<OpportunityStage, BadgeVariant> = {
  NEW: 'neutral',
  QUALIFIED: 'info',
  PROPOSAL: 'info',
  NEGOTIATION: 'warning',
  WON: 'success',
  LOST: 'danger',
};

const stageLabel: Record<OpportunityStage, string> = {
  NEW: 'Nueva',
  QUALIFIED: 'Calificada',
  PROPOSAL: 'Propuesta',
  NEGOTIATION: 'Negociación',
  WON: 'Ganada',
  LOST: 'Perdida',
};

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function SalesManagementView({ scopeLabel }: { scopeLabel: string }) {
  const { notify } = useToast();
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<OpportunityStage | ''>('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OpportunityItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stage, setStage] = useState<OpportunityStage>('NEW');
  const [amount, setAmount] = useState('0');

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const res = await salesService.listOpportunities({
        page,
        limit: 10,
        search,
        stage: stageFilter,
      });
      setOpportunities(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando oportunidades',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, stageFilter, notify]);

  useEffect(() => {
    void loadOpportunities();
  }, [loadOpportunities]);

  useEffect(() => {
    void customersService
      .listCustomers({ limit: 100 })
      .then((res) => setCustomers(res.data))
      .catch(() => undefined);
  }, []);

  const summary = useMemo(() => {
    let openAmount = 0;
    let wonAmount = 0;
    for (const opp of opportunities) {
      if (opp.stage === 'WON') wonAmount += opp.amount;
      else if (opp.stage !== 'LOST') openAmount += opp.amount;
    }
    return { openAmount, wonAmount };
  }, [opportunities]);

  const openCreate = (): void => {
    setEditing(null);
    setCustomerId(customers[0]?.id ?? '');
    setTitle('');
    setDescription('');
    setStage('NEW');
    setAmount('0');
    setFormOpen(true);
  };

  const openEdit = (row: OpportunityItem): void => {
    setEditing(row);
    setCustomerId(row.customerId);
    setTitle(row.title);
    setDescription(row.description ?? '');
    setStage(row.stage);
    setAmount(String(row.amount));
    setFormOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    try {
      const numericAmount = Number(amount) || 0;
      if (editing) {
        await salesService.updateOpportunity(editing.id, {
          title: title.trim(),
          description: description.trim(),
          stage,
          amount: numericAmount,
        });
        notify({ title: 'Oportunidad actualizada', variant: 'success' });
      } else {
        await salesService.createOpportunity({
          customerId,
          title: title.trim(),
          description: description.trim() || undefined,
          stage,
          amount: numericAmount,
        });
        notify({ title: 'Oportunidad creada', variant: 'success' });
      }
      setFormOpen(false);
      await loadOpportunities();
    } catch (err) {
      notify({
        title: 'No se pudo guardar la oportunidad',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const columns: DataTableColumn<OpportunityItem>[] = [
    {
      key: 'title',
      header: 'Oportunidad',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">
            {row.customerName} · {row.ownerEmployeeName}
          </p>
        </div>
      ),
    },
    {
      key: 'stage',
      header: 'Etapa',
      render: (row) => (
        <Badge variant={stageVariant[row.stage]} dot>
          {stageLabel[row.stage]} ({row.probability}%)
        </Badge>
      ),
    },
    {
      key: 'amount',
      header: 'Monto',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.amount, row.currency)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
          Actualizar
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Oportunidades de Venta
          </h1>
          <p className="mt-1 text-sm text-slate-500">{scopeLabel}</p>
        </div>
        <Button onClick={openCreate}>Nueva oportunidad</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Oportunidades listadas"
          value={total}
          icon={<TrendingUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Pipeline abierto (página)"
          value={formatCurrency(summary.openAmount, 'USD')}
          icon={<TrendingUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Cerrado ganado (página)"
          value={formatCurrency(summary.wonAmount, 'USD')}
          icon={<CheckCircleIcon className="h-5 w-5" />}
        />
      </div>

      <DataTable
        columns={columns}
        data={opportunities}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="Sin oportunidades registradas"
        emptyDescription="Crea tu primera oportunidad comercial vinculada a un cliente."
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
                placeholder="Buscar oportunidad o cliente..."
                aria-label="Buscar oportunidades"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
            </div>

            <Select
              aria-label="Filtrar por etapa"
              value={stageFilter}
              onChange={(e) => {
                setStageFilter(e.target.value as OpportunityStage | '');
                setPage(1);
              }}
              options={[
                { value: '', label: 'Todas las etapas' },
                { value: 'NEW', label: 'Nueva' },
                { value: 'QUALIFIED', label: 'Calificada' },
                { value: 'PROPOSAL', label: 'Propuesta' },
                { value: 'NEGOTIATION', label: 'Negociación' },
                { value: 'WON', label: 'Ganada' },
                { value: 'LOST', label: 'Perdida' },
              ]}
            />
          </>
        }
        pagination={{ page, totalPages, total, onPageChange: setPage }}
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Actualizar oportunidad' : 'Nueva oportunidad comercial'}
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="opportunity-form" loading={saving}>
              {editing ? 'Guardar cambios' : 'Crear oportunidad'}
            </Button>
          </>
        }
      >
        <form id="opportunity-form" onSubmit={(e) => void handleSave(e)} className="space-y-4">
          {!editing && (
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
          )}
          <Input
            label="Título de la oportunidad"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Etapa"
              value={stage}
              onChange={(e) => setStage(e.target.value as OpportunityStage)}
              options={[
                { value: 'NEW', label: 'Nueva' },
                { value: 'QUALIFIED', label: 'Calificada' },
                { value: 'PROPOSAL', label: 'Propuesta' },
                { value: 'NEGOTIATION', label: 'Negociación' },
                { value: 'WON', label: 'Ganada' },
                { value: 'LOST', label: 'Perdida' },
              ]}
            />
            <Input
              label="Monto estimado"
              type="number"
              min="0"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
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
