import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Button, Card, Input } from '../../components/ui';
import { authService } from '../../services/auth.service';
import { ApiClientError } from '../../services/http-client';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const { notify } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError('El enlace de restablecimiento no incluye un token válido.');
      return;
    }
    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.resetPassword({ token, newPassword });
      notify({
        title: 'Contraseña actualizada',
        description: result.message,
        variant: 'success',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'No se pudo restablecer la contraseña.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-2">
        <Badge variant="warning">Restablecimiento</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Nueva contraseña</h1>
        <p className="text-sm text-slate-500">
          Establece una nueva clave segura. Todas las sesiones anteriores se cerrarán.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
        <Input
          label="Nueva contraseña"
          type="password"
          name="newPassword"
          autoComplete="new-password"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Input
          label="Confirmar nueva contraseña"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Guardar nueva contraseña
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
          ← Volver a iniciar sesión
        </Link>
      </p>
    </Card>
  );
}
