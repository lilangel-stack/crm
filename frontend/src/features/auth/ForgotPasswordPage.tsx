import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Input } from '../../components/ui';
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
    <Card className="p-6 sm:p-8">
      <div className="space-y-2">
        <Badge variant="warning">Seguridad de cuenta</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recuperar contraseña</h1>
        <p className="text-sm text-slate-500">
          Indica el correo asociado a tu cuenta para recibir instrucciones de restablecimiento.
        </p>
      </div>

      {confirmationMessage ? (
        <div
          role="status"
          className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {confirmationMessage}
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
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

      <p className="mt-6 text-center text-sm text-slate-600">
        <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
          ← Volver a iniciar sesión
        </Link>
      </p>
    </Card>
  );
}
