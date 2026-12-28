import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../../app/providers/auth.context';
import { useAuth } from '../../app/providers/useAuth';
import { useToast } from '../../components/feedback/useToast';
import { Button, Input } from '../../components/ui';
import { healthService } from '../../services/health.service';
import { ApiClientError } from '../../services/http-client';

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    healthService.warmUpBackend();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Ingresa un correo electrónico válido.';
    }
    if (password.length < 8) {
      nextErrors.password = 'La contraseña debe tener al menos 8 caracteres.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      notify({
        title: `Bienvenido, ${user.firstName}`,
        description: 'Sesión iniciada correctamente.',
        variant: 'success',
      });
      navigate(getDefaultRouteForRoles(user.roles), { replace: true });
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'No se pudo iniciar sesión. Verifica tu conexión.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Iniciar sesión</h1>
        <p className="text-sm text-zinc-400">
          Ingresa tus credenciales para acceder a tu panel CRM.
        </p>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
        >
          {formError}
        </p>
      )}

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
          error={errors.email}
        />

        <Input
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <div className="flex items-center justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Entrar al sistema
        </Button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[11px] text-zinc-500">o</span>
        <div className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <p className="text-center text-sm text-zinc-400">
        ¿Aún no tienes cuenta de cliente?{' '}
        <Link
          to="/register"
          className="font-medium text-white underline underline-offset-4 transition-colors hover:text-zinc-300"
        >
          Crear cuenta
        </Link>
      </p>
    </div>
  );
}
