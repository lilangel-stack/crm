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
import { employeesService } from '../../services/employees.service';
import { ApiClientError } from '../../services/http-client';
import type { EmployeeItem } from '../../types/admin.types';
import type { CustomerItem, CustomerStatus, CustomerType } from '../../types/customer.types';

const customerStatusVariant: Record<CustomerStatus, BadgeVariant> = {
  LEAD: 'neutral',
  PROSPECT: 'info',
  ACTIVE: 'success',
  INACTIVE: 'warning',
};

const customerStatusLabel: Record<CustomerStatus, string> = {
  LEAD: 'Lead',
  PROSPECT: 'Prospecto',
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
};

export interface CustomersManagementViewProps {
  mode: 'admin' | 'employee';
}

export function CustomersManagementView({ mode }: CustomersManagementViewProps) {
  const { notify } = useToast();
  const isAdmin = mode === 'admin';

  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | ''>('');

  // Create/Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [type, setType] = useState<CustomerType>('COMPANY');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState<CustomerStatus>('LEAD');
  const [notes, setNotes] = useState('');

  // Assignments modal state (admin only)
  const [assigningCustomer, setAssigningCustomer] = useState<CustomerItem | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [isPrimary, setIsPrimary] = useState(true);
  const [assigning, setAssigning] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customersService.listCustomers({
        page,
        limit: 10,
        search,
        status: statusFilter,
      });
      setCustomers(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando clientes',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, notify]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    if (!isAdmin) return;
    void employeesService
      .listEmployees({ limit: 100 })
      .then((res) => setEmployees(res.data))
      .catch(() => undefined);
  }, [isAdmin]);

  const openCreateModal = (): void => {
    setEditingCustomer(null);
    setType('COMPANY');
    setCompanyName('');
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setStatus('LEAD');
    setNotes('');
    setFormOpen(true);
  };

  const openEditModal = (row: CustomerItem): void => {
    setEditingCustomer(row);
    setType(row.type);
    setCompanyName(row.companyName ?? '');
    setFirstName(row.firstName);
    setLastName(row.lastName);
    setEmail(row.email);
    setPhone(row.phone ?? '');
    setAddress(row.address ?? '');
    setStatus(row.status);
    setNotes(row.notes ?? '');
    setFormOpen(true);
  };

  const handleSaveCustomer = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        type,
        companyName: companyName.trim() || undefined,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        status,
        notes: notes.trim() || undefined,
      };

      if (editingCustomer) {
        await customersService.updateCustomer(editingCustomer.id, payload);
        notify({ title: 'Cliente actualizado', variant: 'success' });
      } else {
        await customersService.createCustomer(payload);
        notify({
          title: 'Cliente creado',
          description: isAdmin
            ? 'El cliente quedó registrado en la cartera global.'
            : 'El cliente fue creado y asignado automáticamente a tu cartera.',
          variant: 'success',
        });
      }

      setFormOpen(false);
      await loadCustomers();
    } catch (err) {
      notify({
        title: 'No se pudo guardar el cliente',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: CustomerItem): Promise<void> => {
    try {
      await customersService.deleteCustomer(row.id);
      notify({
        title: 'Cliente archivado',
        description: `${row.companyName ?? row.email} fue eliminado lógicamente.`,
        variant: 'success',
      });
      await loadCustomers();
    } catch (err) {
      notify({
        title: 'No se pudo eliminar el cliente',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    }
  };

  const handleAssignEmployee = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!assigningCustomer || !selectedEmployeeId) return;

    setAssigning(true);
    try {
      const updated = await customersService.assignEmployee(assigningCustomer.id, {
        employeeId: selectedEmployeeId,
        isPrimary,
      });
      setAssigningCustomer(updated);
      setSelectedEmployeeId('');
      setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      notify({ title: 'Empleado asignado', variant: 'success' });
    } catch (err) {
      notify({
        title: 'No se pudo asignar el empleado',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async (assignmentId: string): Promise<void> => {
    if (!assigningCustomer) return;
    try {
      const updated = await customersService.unassignEmployee(assigningCustomer.id, assignmentId);
      setAssigningCustomer(updated);
      setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      notify({ title: 'Asignación removida', variant: 'info' });
    } catch (err) {
      notify({
        title: 'No se pudo remover la asignación',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    }
  };

  const columns: DataTableColumn<CustomerItem>[] = [
    {
      key: 'customer',
      header: 'Cliente',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-100">
            {row.companyName ?? `${row.firstName} ${row.lastName}`}
          </p>
          <p className="text-xs text-zinc-400">
            {row.firstName} {row.lastName} · {row.email}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge variant={customerStatusVariant[row.status]} dot>
          {customerStatusLabel[row.status]}
        </Badge>
      ),
    },
    {
      key: 'assignments',
      header: 'Responsables',
      render: (row) =>
        row.activeAssignments.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {row.activeAssignments.map((a) => (
              <Badge key={a.id} variant={a.isPrimary ? 'info' : 'neutral'}>
                {a.employeeCode} · {a.employeeName}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-xs text-zinc-500">Sin asignar</span>
        ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => openEditModal(row)}>
            Editar
          </Button>
          {isAdmin && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setAssigningCustomer(row);
                  setSelectedEmployeeId('');
                  setIsPrimary(true);
                }}
              >
                Asignar
              </Button>
              <Button variant="danger" size="sm" onClick={() => void handleDelete(row)}>
                Eliminar
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {isAdmin ? 'Gestión de Clientes' : 'Mis Clientes Asignados'}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {isAdmin
              ? 'Cartera global de clientes y asignaciones a ejecutivos comerciales.'
              : 'Cartera aislada exclusivamente a los clientes asignados a tu perfil.'}
          </p>
        </div>
        <Button onClick={openCreateModal}>Nuevo cliente</Button>
      </div>

      <DataTable
        columns={columns}
        data={customers}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="No se encontraron clientes"
        emptyDescription={
          isAdmin
            ? 'Crea un cliente o ajusta los filtros de búsqueda.'
            : 'Aún no tienes clientes asignados para los criterios seleccionados.'
        }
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
                placeholder="Buscar por empresa, nombre o correo..."
                aria-label="Buscar clientes"
                className="w-full rounded-lg border border-white/[0.10] bg-[#161619] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:ring-2 focus:ring-white/10 focus:outline-none"
              />
            </div>

            <Select
              aria-label="Filtrar clientes por estado"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as CustomerStatus | '');
                setPage(1);
              }}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'LEAD', label: 'Lead' },
                { value: 'PROSPECT', label: 'Prospecto' },
                { value: 'ACTIVE', label: 'Activo' },
                { value: 'INACTIVE', label: 'Inactivo' },
              ]}
            />
          </>
        }
        pagination={{ page, totalPages, total, onPageChange: setPage }}
      />

      {/* Create / Edit Customer Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingCustomer ? 'Editar cliente' : 'Registrar nuevo cliente'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="customer-form" loading={saving}>
              {editingCustomer ? 'Guardar cambios' : 'Crear cliente'}
            </Button>
          </>
        }
      >
        <form id="customer-form" onSubmit={(e) => void handleSaveCustomer(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Tipo de cliente"
              value={type}
              onChange={(e) => setType(e.target.value as CustomerType)}
              options={[
                { value: 'COMPANY', label: 'Empresa' },
                { value: 'INDIVIDUAL', label: 'Persona natural' },
              ]}
            />
            <Select
              label="Estado comercial"
              value={status}
              onChange={(e) => setStatus(e.target.value as CustomerStatus)}
              options={[
                { value: 'LEAD', label: 'Lead' },
                { value: 'PROSPECT', label: 'Prospecto' },
                { value: 'ACTIVE', label: 'Activo' },
                { value: 'INACTIVE', label: 'Inactivo' },
              ]}
            />
          </div>

          <Input
            label="Nombre de empresa"
            placeholder="Ej. Innovación Sur S.A.S."
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Nombre de contacto"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              label="Apellido de contacto"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Correo electrónico"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input label="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <Input label="Dirección" value={address} onChange={(e) => setAddress(e.target.value)} />

          <Textarea
            label="Notas internas"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </form>
      </Modal>

      {/* Assignments Modal (ADMIN) */}
      <Modal
        open={Boolean(assigningCustomer)}
        onClose={() => setAssigningCustomer(null)}
        title={`Asignaciones${assigningCustomer ? `: ${assigningCustomer.companyName ?? assigningCustomer.email}` : ''}`}
        description="Solo los empleados con asignación activa pueden ver y gestionar este cliente."
      >
        {assigningCustomer && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                Asignaciones activas
              </p>
              {assigningCustomer.activeAssignments.length === 0 ? (
                <p className="text-sm text-zinc-500">Sin empleados asignados todavía.</p>
              ) : (
                <div className="space-y-2">
                  {assigningCustomer.activeAssignments.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#161619] px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-zinc-100">
                          {item.employeeName}{' '}
                          <span className="text-xs text-zinc-400">({item.employeeCode})</span>
                        </p>
                        {item.isPrimary && <Badge variant="info">Responsable principal</Badge>}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleUnassign(item.id)}
                      >
                        Quitar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => void handleAssignEmployee(e)}
              className="space-y-3 border-t border-white/[0.08] pt-4"
            >
              <Select
                label="Asignar empleado"
                placeholder="Selecciona un empleado..."
                required
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                options={employees.map((emp) => ({
                  value: emp.id,
                  label: `${emp.employeeCode} — ${emp.user.firstName} ${emp.user.lastName}`,
                }))}
              />

              <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-zinc-900 accent-white"
                />
                <span>Marcar como responsable principal</span>
              </label>

              <Button type="submit" loading={assigning} className="w-full">
                Confirmar asignación
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
