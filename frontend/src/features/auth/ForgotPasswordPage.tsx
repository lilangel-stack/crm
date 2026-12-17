import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Button, Card, Input } from '../../components/ui';

export function ForgotPasswordPage() {
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setError(undefined);
    notify({
      title: 'Recuperación de contraseña (Fase 4)',
      description:
        'En Fase 4 se enviará un enlace temporal vía Mailpit/SMTP desde POST /api/v1/auth/forgot-password.',
      variant: 'info',
    });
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

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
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

        <Button type="submit" className="w-full" size="lg">
          Enviar enlace de recuperación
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
