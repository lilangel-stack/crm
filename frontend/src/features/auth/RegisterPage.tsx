import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Button, Card, Input } from '../../components/ui';

interface RegisterErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const { notify } = useToast();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const nextErrors: RegisterErrors = {};

    if (!firstName.trim()) {
      nextErrors.firstName = 'El nombre es obligatorio.';
    }
    if (!lastName.trim()) {
      nextErrors.lastName = 'El apellido es obligatorio.';
    }
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Ingresa un correo electrónico válido.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Usa al menos 8 caracteres para tu contraseña.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    notify({
      title: 'Registro disponible en Fase 4',
      description:
        'El alta de clientes mediante POST /api/v1/auth/register se integrará en la Fase 4.',
      variant: 'info',
    });
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-2">
        <Badge variant="neutral">Portal de Clientes</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Crear cuenta</h1>
        <p className="text-sm text-slate-500">
          El registro público crea una cuenta de cliente sujeta a la configuración del sistema.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nombre"
            name="firstName"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            error={errors.firstName}
          />
          <Input
            label="Apellido"
            name="lastName"
            autoComplete="family-name"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            error={errors.lastName}
          />
        </div>

        <Input
          label="Correo electrónico"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="cliente@empresa.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <Input
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="new-password"
          hint="Mínimo 8 caracteres."
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <Input
          label="Confirmar contraseña"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />

        <Button type="submit" className="w-full" size="lg">
          Registrar cuenta
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        ¿Ya tienes una cuenta?{' '}
        <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
          Iniciar sesión
        </Link>
      </p>
    </Card>
  );
}
