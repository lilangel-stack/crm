import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Button, Input } from '../../components/ui';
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
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Nueva contraseña</h1>
        <p className="text-sm text-zinc-400">
          Establece una nueva clave segura. Todas las sesiones anteriores se cerrarán.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
        >
          {error}
        </p>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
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

      <p className="text-center text-sm text-zinc-400">
        <Link to="/login" className="font-medium text-white transition-colors hover:text-zinc-300">
          ← Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}
