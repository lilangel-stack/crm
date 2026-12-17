import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import {
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  Select,
  type BadgeVariant,
  type DataTableColumn,
} from '../../components/ui';
import { SearchIcon } from '../../components/ui/Icons';
import { employeesService } from '../../services/employees.service';
import { ApiClientError } from '../../services/http-client';
import type { EmployeeItem, EmployeeStatus } from '../../types/admin.types';

const employeeStatusVariant: Record<EmployeeStatus, BadgeVariant> = {
  ACTIVE: 'success',
  ON_LEAVE: 'warning',
  INACTIVE: 'neutral',
};

const employeeStatusLabel: Record<EmployeeStatus, string> = {
  ACTIVE: 'Activo',
  ON_LEAVE: 'Licencia / Vacaciones',
  INACTIVE: 'Inactivo',
};

export function EmployeesPage() {
  const { notify } = useToast();

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | ''>('');

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [employeeCode, setEmployeeCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [jobTitle, setJobTitle] = useState('');

  // Edit modal
  const [editing, setEditing] = useState<EmployeeItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [editDepartment, setEditDepartment] = useState('');
  const [editJobTitle, setEditJobTitle] = useState('');
  const [editStatus, setEditStatus] = useState<EmployeeStatus>('ACTIVE');

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeesService.listEmployees({
        page,
        limit: 10,
        search,
        status: statusFilter,
      });
      setEmployees(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando empleados',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, notify]);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setCreating(true);
    try {
      await employeesService.createEmployee({
        employeeCode: employeeCode.trim().toUpperCase(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        department: department.trim() || undefined,
        jobTitle: jobTitle.trim() || undefined,
      });
      setCreateOpen(false);
      setEmployeeCode('');
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setDepartment('');
      setJobTitle('');
      notify({
        title: 'Empleado creado',
        description: 'Se creó la cuenta con rol EMPLOYEE y su perfil laboral en una transacción.',
        variant: 'success',
      });
      await loadEmployees();
    } catch (err) {
      notify({
        title: 'No se pudo crear el empleado',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (row: EmployeeItem): void => {
    setEditing(row);
    setEditDepartment(row.department ?? '');
    setEditJobTitle(row.jobTitle ?? '');
    setEditStatus(row.status);
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await employeesService.updateEmployee(editing.id, {
        department: editDepartment.trim(),
        jobTitle: editJobTitle.trim(),
        status: editStatus,
      });
      setEditing(null);
      notify({
        title: 'Empleado actualizado',
        description: 'Los datos laborales se guardaron correctamente.',
        variant: 'success',
      });
      await loadEmployees();
    } catch (err) {
      notify({
        title: 'No se pudo actualizar el empleado',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const columns: DataTableColumn<EmployeeItem>[] = [
    {
      key: 'code',
      header: 'Código',
      render: (row) => <Badge variant="neutral">{row.employeeCode}</Badge>,
    },
    {
      key: 'employee',
      header: 'Empleado',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">
            {row.user.firstName} {row.user.lastName}
          </p>
          <p className="text-xs text-slate-500">{row.user.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Departamento / Cargo',
      render: (row) => (
        <div>
          <p className="text-slate-900">{row.department ?? '—'}</p>
          <p className="text-xs text-slate-500">{row.jobTitle ?? 'Sin cargo'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge variant={employeeStatusVariant[row.status]} dot>
          {employeeStatusLabel[row.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
          Editar
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Gestión de Empleados</h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra el equipo comercial y operativo vinculado a cuentas de usuario.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Nuevo empleado</Button>
      </div>

      <DataTable
        columns={columns}
        data={employees}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="No hay empleados registrados"
        emptyDescription="Crea el primer empleado para asignarle clientes y oportunidades."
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
                placeholder="Buscar por código, nombre o área..."
                aria-label="Buscar empleados"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
            </div>

            <Select
              aria-label="Filtrar empleados por estado"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as EmployeeStatus | '');
                setPage(1);
              }}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'ACTIVE', label: 'Activos' },
                { value: 'ON_LEAVE', label: 'Licencia / Vacaciones' },
                { value: 'INACTIVE', label: 'Inactivos' },
              ]}
            />
          </>
        }
        pagination={{
          page,
          totalPages,
          total,
          onPageChange: setPage,
        }}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar nuevo empleado"
        description="Crea automáticamente la cuenta de usuario con rol EMPLOYEE y su ficha laboral."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="create-employee-form" loading={creating}>
              Crear empleado
            </Button>
          </>
        }
      >
        <form
          id="create-employee-form"
          onSubmit={(e) => void handleCreate(e)}
          className="space-y-4"
        >
          <Input
            label="Código de empleado"
            placeholder="EMP-002"
            required
            value={employeeCode}
            onChange={(e) => setEmployeeCode(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Nombre"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              label="Apellido"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <Input
            label="Correo corporativo"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Contraseña inicial"
            type="password"
            hint="Mínimo 8 caracteres."
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Departamento"
              placeholder="Ventas"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
            <Input
              label="Cargo"
              placeholder="Ejecutivo Comercial"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Editar empleado${editing ? `: ${editing.employeeCode}` : ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button type="submit" form="edit-employee-form" loading={saving}>
              Guardar cambios
            </Button>
          </>
        }
      >
        <form id="edit-employee-form" onSubmit={(e) => void handleUpdate(e)} className="space-y-4">
          <Input
            label="Departamento"
            value={editDepartment}
            onChange={(e) => setEditDepartment(e.target.value)}
          />
          <Input
            label="Cargo"
            value={editJobTitle}
            onChange={(e) => setEditJobTitle(e.target.value)}
          />
          <Select
            label="Estado laboral"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value as EmployeeStatus)}
            options={[
              { value: 'ACTIVE', label: 'Activo' },
              { value: 'ON_LEAVE', label: 'Licencia / Vacaciones' },
              { value: 'INACTIVE', label: 'Inactivo' },
            ]}
          />
        </form>
      </Modal>
    </div>
  );
}
