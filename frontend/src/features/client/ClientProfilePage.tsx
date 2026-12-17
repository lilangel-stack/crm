import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Button, Card, CardHeader, Input, LoadingState } from '../../components/ui';
import { customersService } from '../../services/customers.service';
import { ApiClientError } from '../../services/http-client';
import type { ClientPortalProfile } from '../../types/customer.types';

export function ClientProfilePage() {
  const { notify } = useToast();
  const [profile, setProfile] = useState<ClientPortalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await customersService.getClientProfile();
      setProfile(data);
      setFirstName(data.firstName);
      setLastName(data.lastName);
      setPhone(data.phone ?? '');
      setCompanyName(data.companyName ?? '');
      setAddress(data.address ?? '');
    } catch (err) {
      notify({
        title: 'Error cargando tu perfil',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await customersService.updateClientProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        companyName: companyName.trim(),
        address: address.trim(),
      });
      setProfile(updated);
      notify({
        title: 'Perfil actualizado',
        description: 'Tus datos personales fueron guardados correctamente.',
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'No se pudo actualizar tu perfil',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando tu información de cliente..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mi Perfil</h1>
          <p className="mt-1 text-sm text-slate-500">
            Consulta y actualiza únicamente la información asociada a tu propia cuenta.
          </p>
        </div>
        {profile?.status && <Badge variant="success">{profile.status}</Badge>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader
            title="Información personal y de contacto"
            description="El correo de acceso y estado comercial son administrados por tu organización."
          />

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            <Input label="Correo de cuenta" value={profile?.email ?? ''} disabled />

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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input
                label="Empresa"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <Input label="Dirección" value={address} onChange={(e) => setAddress(e.target.value)} />

            <div className="pt-2">
              <Button type="submit" loading={saving}>
                Guardar cambios
              </Button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader
            title="Ejecutivo asignado"
            description="Contacto comercial responsable de tu cuenta."
          />
          <div className="mt-5">
            {profile?.assignedExecutive ? (
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  {profile.assignedExecutive.name}
                </p>
                <p className="mt-1 text-xs text-slate-600">{profile.assignedExecutive.email}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Aún no tienes un ejecutivo comercial asignado.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
