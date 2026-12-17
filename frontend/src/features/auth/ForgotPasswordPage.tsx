import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input } from '../../components/ui';
import { authService } from '../../services/auth.service';
import { ApiClientError } from '../../services/http-client';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setError(undefined);
    setSubmitting(true);
    try {
      const result = await authService.forgotPassword(email.trim());
      setConfirmationMessage(result.message);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'No se pudo procesar la solicitud. Intenta nuevamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Recuperar contraseña</h1>
        <p className="text-sm text-zinc-400">
          Indica el correo asociado a tu cuenta para recibir instrucciones de restablecimiento.
        </p>
      </div>

      {confirmationMessage ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
        >
          {confirmationMessage}
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          <Input
            label="Correo electrónico"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="usuario@empresa.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />

          <Button type="submit" className="w-full" size="lg" loading={submitting}>
            Enviar enlace de recuperación
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-zinc-400">
        <Link to="/login" className="font-medium text-white transition-colors hover:text-zinc-300">
          ← Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}
