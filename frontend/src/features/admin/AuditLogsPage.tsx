import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../components/feedback/useToast';
import { Badge, DataTable, Select, type DataTableColumn } from '../../components/ui';
import { auditService } from '../../services/audit.service';
import { ApiClientError } from '../../services/http-client';
import type { AuditLogItem } from '../../types/insights.types';

export function AuditLogsPage() {
  const { notify } = useToast();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [entityType, setEntityType] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await auditService.listAuditLogs({
        page,
        limit: 15,
        entityType: entityType || undefined,
      });
      setLogs(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando auditoría',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, entityType, notify]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const columns: DataTableColumn<AuditLogItem>[] = [
    {
      key: 'action',
      header: 'Evento',
      render: (row) => (
        <Badge
          variant={
            row.action.includes('FAILED') ||
            row.action.includes('UNAUTHORIZED') ||
            row.action.includes('REUSE')
              ? 'danger'
              : 'info'
          }
        >
          {row.action}
        </Badge>
      ),
    },
    {
      key: 'entity',
      header: 'Entidad',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.entityType}</p>
          {row.entityId && (
            <p className="font-mono text-[11px] text-slate-400">{row.entityId.slice(0, 13)}…</p>
          )}
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (row) =>
        row.actor ? (
          <div>
            <p className="text-slate-900">
              {row.actor.firstName} {row.actor.lastName}
            </p>
            <p className="text-xs text-slate-500">{row.actor.email}</p>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Anónimo / Sistema</span>
        ),
    },
    {
      key: 'createdAt',
      header: 'Fecha y hora',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-slate-500 tabular-nums">
          {new Date(row.createdAt).toLocaleString('es-CO')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Auditoría del Sistema</h1>
        <p className="mt-1 text-sm text-slate-500">
          Registro inmutable (append-only) de accesos, seguridad y operaciones críticas.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="Sin registros de auditoría"
        toolbar={
          <Select
            aria-label="Filtrar por entidad auditada"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'Todas las entidades' },
              { value: 'Auth', label: 'Auth' },
              { value: 'User', label: 'User' },
              { value: 'Role', label: 'Role' },
              { value: 'Employee', label: 'Employee' },
              { value: 'Customer', label: 'Customer' },
              { value: 'Opportunity', label: 'Opportunity' },
              { value: 'SystemSetting', label: 'SystemSetting' },
            ]}
          />
        }
        pagination={{ page, totalPages, total, onPageChange: setPage }}
      />
    </div>
  );
}
