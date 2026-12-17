import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  LoadingState,
  Modal,
  Textarea,
} from '../../components/ui';
import { ShieldIcon } from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { rolesService } from '../../services/roles.service';
import type { PermissionItem, RoleItem } from '../../types/auth.types';

export function RolesPage() {
  const { notify } = useToast();
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [draftPermissions, setDraftPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [fetchedRoles, fetchedPermissions] = await Promise.all([
        rolesService.listRoles(),
        rolesService.listPermissions(),
      ]);
      setRoles(fetchedRoles);
      setPermissions(fetchedPermissions);
      setSelectedRoleId((prev) => {
        const current = fetchedRoles.find((r) => r.id === prev) ?? fetchedRoles[0] ?? null;
        if (current) {
          setDraftPermissions(current.permissions);
          return current.id;
        }
        return null;
      });
    } catch (err) {
      notify({
        title: 'Error cargando roles y permisos',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? null,
    [roles, selectedRoleId],
  );

  const permissionsByResource = useMemo(() => {
    const grouped = new Map<string, PermissionItem[]>();
    for (const perm of permissions) {
      const list = grouped.get(perm.resource) ?? [];
      list.push(perm);
      grouped.set(perm.resource, list);
    }
    return Array.from(grouped.entries());
  }, [permissions]);

  const handleSelectRole = (role: RoleItem): void => {
    setSelectedRoleId(role.id);
    setDraftPermissions(role.permissions);
  };

  const togglePermission = (code: string): void => {
    setDraftPermissions((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    );
  };

  const handleSavePermissions = async (): Promise<void> => {
    if (!selectedRole) return;
    setSaving(true);
    try {
      const updated = await rolesService.updateRolePermissions(selectedRole.id, draftPermissions);
      setRoles((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setDraftPermissions(updated.permissions);
      notify({
        title: 'Permisos actualizados',
        description: `Se actualizaron los permisos del rol ${updated.name} (auditado).`,
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'No se pudieron actualizar los permisos',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setCreating(true);
    try {
      const created = await rolesService.createRole({
        code: newCode.trim().toUpperCase(),
        name: newName.trim(),
        description: newDescription.trim() || undefined,
      });
      setRoles((prev) => [...prev, created]);
      setSelectedRoleId(created.id);
      setDraftPermissions(created.permissions);
      setCreateOpen(false);
      setNewCode('');
      setNewName('');
      setNewDescription('');
      notify({
        title: 'Rol creado',
        description: `El rol ${created.name} (${created.code}) fue creado.`,
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'No se pudo crear el rol',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteRole = async (role: RoleItem): Promise<void> => {
    try {
      await rolesService.deleteRole(role.id);
      const remaining = roles.filter((r) => r.id !== role.id);
      setRoles(remaining);
      const next = remaining[0] ?? null;
      setSelectedRoleId(next?.id ?? null);
      setDraftPermissions(next?.permissions ?? []);
      notify({
        title: 'Rol eliminado',
        description: `El rol ${role.name} fue eliminado.`,
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'No se pudo eliminar el rol',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    }
  };

  if (loading) {
    return <LoadingState message="Cargando matriz de roles y permisos..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Roles y Permisos</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Administra los roles RBAC y sus permisos granulares. Todos los cambios se registran en
            auditoría.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Crear rol personalizado</Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader title="Roles configurados" description={`${roles.length} roles activos`} />
          <div className="mt-4 space-y-2">
            {roles.map((role) => {
              const active = role.id === selectedRoleId;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleSelectRole(role)}
                  className={`flex w-full cursor-pointer items-start justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-white/30 bg-white/[0.08]'
                      : 'border-white/[0.07] bg-[#161619] hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{role.name}</span>
                      {role.isSystem && <Badge variant="info">Sistema</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {role.code} · {role.permissions.length} permisos · {role.usersCount} usuarios
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-8">
          {selectedRole ? (
            <>
              <CardHeader
                title={`Permisos de ${selectedRole.name}`}
                description={selectedRole.description ?? selectedRole.code}
                action={
                  <div className="flex items-center gap-2">
                    {!selectedRole.isSystem && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => void handleDeleteRole(selectedRole)}
                      >
                        Eliminar rol
                      </Button>
                    )}
                    <Button size="sm" loading={saving} onClick={() => void handleSavePermissions()}>
                      Guardar permisos
                    </Button>
                  </div>
                }
              />

              <div className="mt-6 space-y-5">
                {permissionsByResource.map(([resource, items]) => (
                  <div
                    key={resource}
                    className="rounded-xl border border-white/[0.08] bg-[#0e0e11] p-4"
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <ShieldIcon className="h-4 w-4 text-zinc-300" />
                      <h3 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                        {resource}
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {items.map((perm) => {
                        const checked = draftPermissions.includes(perm.code);
                        return (
                          <label
                            key={perm.id}
                            className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-white/[0.06] bg-[#141418] p-2.5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePermission(perm.code)}
                              className="mt-0.5 h-4 w-4 rounded border-white/20 bg-zinc-900 accent-white"
                            />
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold text-zinc-100">
                                {perm.code}
                              </span>
                              {perm.description && (
                                <span className="block text-xs text-zinc-400">
                                  {perm.description}
                                </span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-zinc-400">Selecciona un rol para ver sus permisos.</p>
          )}
        </Card>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nuevo rol personalizado"
        description="Define el código y nombre del rol; luego podrás asignar sus permisos granulares."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="create-role-form" loading={creating}>
              Crear rol
            </Button>
          </>
        }
      >
        <form
          id="create-role-form"
          onSubmit={(e) => void handleCreateRole(e)}
          className="space-y-4"
        >
          <Input
            label="Código único"
            placeholder="SALES_MANAGER"
            hint="Mayúsculas, números y guiones bajos."
            required
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
          />
          <Input
            label="Nombre visible"
            placeholder="Gerente Comercial"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Textarea
            label="Descripción"
            placeholder="Responsabilidades principales del rol..."
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
