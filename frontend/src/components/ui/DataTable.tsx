import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { TableSkeleton } from './LoadingState';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => ReactNode;
}

export interface DataTablePagination {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  toolbar?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  pagination?: DataTablePagination;
  className?: string;
}

const alignClass = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  toolbar,
  emptyTitle = 'No se encontraron registros',
  emptyDescription = 'Cuando existan datos disponibles o coincidan con tus filtros aparecerán aquí.',
  emptyAction,
  pagination,
  className,
}: DataTableProps<T>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101014]',
        className,
      )}
    >
      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          {toolbar}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={Math.max(1, columns.length)} />
      ) : data.length === 0 ? (
        <div className="p-6">
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/[0.07]">
            <thead className="bg-white/[0.02]">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      'px-5 py-3.5 text-xs font-medium tracking-wider text-zinc-400 uppercase',
                      alignClass[column.align ?? 'left'],
                      column.className,
                    )}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] bg-transparent">
              {data.map((row) => (
                <tr key={rowKey(row)} className="transition-colors hover:bg-[#d9b2c9]/[0.04]">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'px-5 py-3.5 text-sm text-zinc-300',
                        alignClass[column.align ?? 'left'],
                        column.className,
                      )}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-white/[0.015] px-5 py-3 text-xs text-zinc-400">
          <p className="tabular-nums">
            Página <span className="font-semibold text-white">{pagination.page}</span> de{' '}
            <span className="font-semibold text-white">{pagination.totalPages}</span> ·{' '}
            <span className="font-semibold text-white">{pagination.total}</span> registros
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
