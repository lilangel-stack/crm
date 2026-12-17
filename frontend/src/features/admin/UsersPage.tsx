import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../app/providers/useAuth';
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
import { ApiClientError } from '../../services/http-client';
import { rolesService } from '../../services/roles.service';
import { usersService } from '../../services/users.service';
import type { UserItem, UserStatus } from '../../types/admin.types';
import type { RoleItem } from '../../types/auth.types';

const statusBadgeVariant: Record<UserStatus, BadgeVariant> = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  SUSPENDED: 'danger',
};

const statusLabel: Record<UserStatus, string> = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  SUSPENDED: 'Suspendido',
};

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const { notify } = useToast();

  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserStatus | ''>('');

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['CLIENT']);

  // Edit modal state
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editStatus, setEditStatus] = useState<UserStatus>('ACTIVE');
  const [editRoles, setEditRoles] = useState<string[]>([]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await usersService.listUsers({
        page,
        limit: 10,
        search,
        status: statusFilter,
      });
      setUsers(res.data);
      if (res.meta) {
        setTotalPages(res.meta.totalPages);
        setTotal(res.meta.total);
      }
    } catch (err) {
      notify({
        title: 'Error cargando usuarios',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, notify]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    void rolesService
      .listRoles()
      .then(setRoles)
      .catch(() => undefined);
  }, []);

  const toggleRoleInList = (list: string[], code: string): string[] =>
    list.includes(code) ? list.filter((item) => item !== code) : [...list, code];

  const handleCreate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (selectedRoles.length === 0) {
      notify({ title: 'Selecciona al menos un rol', variant: 'warning' });
      return;
    }

    setCreating(true);
    try {
      await usersService.createUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        roleCodes: selectedRoles,
      });
      setCreateOpen(false);
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setSelectedRoles(['CLIENT']);
      notify({
        title: 'Usuario creado',
        description: 'La cuenta fue registrada y auditada correctamente.',
        variant: 'success',
      });
      await loadUsers();
    } catch (err) {
      notify({
        title: 'No se pudo crear el usuario',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (row: UserItem): void => {
    setEditingUser(row);
    setEditFirstName(row.firstName);
    setEditLastName(row.lastName);
    setEditPhone(row.phone ?? '');
    setEditStatus(row.status);
    setEditRoles(row.roles);
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!editingUser) return;
    if (editRoles.length === 0) {
      notify({ title: 'El usuario debe tener al menos un rol', variant: 'warning' });
      return;
    }

    setSavingEdit(true);
    try {
      await usersService.updateUser(editingUser.id, {
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
        phone: editPhone.trim(),
        status: editStatus,
        roleCodes: editRoles,
      });
      setEditingUser(null);
      notify({
        title: 'Usuario actualizado',
        description: 'Los cambios quedaron registrados en auditoría.',
        variant: 'success',
      });
      await loadUsers();
    } catch (err) {
      notify({
        title: 'No se pudo actualizar el usuario',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (row: UserItem): Promise<void> => {
    try {
      await usersService.deleteUser(row.id);
      notify({
        title: 'Usuario desactivado',
        description: `Se revocaron las sesiones activas de ${row.email}.`,
        variant: 'success',
      });
      await loadUsers();
    } catch (err) {
      notify({
        title: 'No se pudo eliminar el usuario',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    }
  };

  const columns: DataTableColumn<UserItem>[] = [
    {
      key: 'name',
      header: 'Usuario',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-100">
            {row.firstName} {row.lastName}
          </p>
          <p className="text-xs text-zinc-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'roles',
      header: 'Roles',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {row.roles.map((code) => (
            <Badge key={code} variant={code === 'ADMIN' ? 'info' : 'neutral'}>
              {code}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge variant={statusBadgeVariant[row.status]} dot>
          {statusLabel[row.status]}
        </Badge>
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
          {row.id !== currentUser?.id && (
            <Button variant="danger" size="sm" onClick={() => void handleDelete(row)}>
              Desactivar
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Gestión de Usuarios</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Administra cuentas, estados y asignación de roles RBAC con revocación inmediata de
            sesiones.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Nuevo usuario</Button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        rowKey={(row) => row.id}
        loading={loading}
        emptyTitle="No hay usuarios para mostrar"
        emptyDescription="Ajusta los filtros o crea un nuevo usuario."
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
                placeholder="Buscar por nombre o correo..."
                aria-label="Buscar usuarios"
                className="w-full rounded-lg border border-white/[0.10] bg-[#161619] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:ring-2 focus:ring-white/10 focus:outline-none"
              />
            </div>

            <Select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as UserStatus | '');
                setPage(1);
              }}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'ACTIVE', label: 'Activos' },
                { value: 'INACTIVE', label: 'Inactivos' },
                { value: 'SUSPENDED', label: 'Suspendidos' },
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

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Crear usuario"
        description="Se cifrará la contraseña con Argon2id y se asignarán los roles seleccionados."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="create-user-form" loading={creating}>
              Crear usuario
            </Button>
          </>
        }
      >
        <form id="create-user-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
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
            label="Correo electrónico"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input label="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input
            label="Contraseña inicial"
            type="password"
            hint="Mínimo 8 caracteres."
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium tracking-wide text-zinc-300">
              Roles asignados *
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.10] bg-[#161619] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06]"
                >
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role.code)}
                    onChange={() => setSelectedRoles((prev) => toggleRoleInList(prev, role.code))}
                    className="h-4 w-4 rounded border-white/20 bg-zinc-900 accent-white"
                  />
                  <span>{role.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={`Editar usuario${editingUser ? `: ${editingUser.email}` : ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancelar
            </Button>
            <Button type="submit" form="edit-user-form" loading={savingEdit}>
              Guardar cambios
            </Button>
          </>
        }
      >
        <form id="edit-user-form" onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Nombre"
              required
              value={editFirstName}
              onChange={(e) => setEditFirstName(e.target.value)}
            />
            <Input
              label="Apellido"
              required
              value={editLastName}
              onChange={(e) => setEditLastName(e.target.value)}
            />
          </div>
          <Input
            label="Teléfono"
            value={editPhone}
            onChange={(e) => setEditPhone(e.target.value)}
          />
          <Select
            label="Estado de la cuenta"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value as UserStatus)}
            options={[
              { value: 'ACTIVE', label: 'Activo' },
              { value: 'INACTIVE', label: 'Inactivo' },
              { value: 'SUSPENDED', label: 'Suspendido' },
            ]}
          />
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium tracking-wide text-zinc-300">
              Roles asignados
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.10] bg-[#161619] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06]"
                >
                  <input
                    type="checkbox"
                    checked={editRoles.includes(role.code)}
                    onChange={() => setEditRoles((prev) => toggleRoleInList(prev, role.code))}
                    className="h-4 w-4 rounded border-white/20 bg-zinc-900 accent-white"
                  />
                  <span>{role.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </form>
      </Modal>
    </div>
  );
}
