import { useState, type FormEvent } from 'react';
import { useToast } from '../../components/feedback/useToast';
import { Button, Card, CardHeader, Input } from '../../components/ui';
import { authService } from '../../services/auth.service';
import { ApiClientError } from '../../services/http-client';

export function AccountSettingsPage() {
  const { notify } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }

    setSaving(true);
    try {
      const res = await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify({
        title: 'Contraseña actualizada',
        description: res.message,
        variant: 'success',
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'No se pudo actualizar la contraseña.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Configuración de Cuenta
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Actualiza tu contraseña de acceso. Por seguridad, tus demás sesiones activas se cerrarán.
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader
          title="Cambiar contraseña"
          description="Usa una contraseña segura de al menos 8 caracteres."
        />

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
          >
            {error}
          </p>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <Input
            label="Contraseña actual"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="Nueva contraseña"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            label="Confirmar nueva contraseña"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button type="submit" loading={saving}>
            Actualizar contraseña
          </Button>
        </form>
      </Card>
    </div>
  );
}
