import { Link } from 'react-router-dom';
import { ShieldIcon } from '../../components/ui/Icons';

export function ForbiddenPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-200">
        <ShieldIcon className="h-7 w-7" />
      </div>
      <p className="mt-5 text-sm font-semibold text-red-600">403 · Acceso restringido</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        No tienes permisos para ver esta sección
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Tu cuenta no cuenta con el rol o los permisos necesarios para acceder a este recurso. Si
        necesitas acceso, solicita autorización a un administrador.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Volver al inicio
        </Link>
        <Link
          to="/login"
          className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Cambiar de cuenta
        </Link>
      </div>
    </main>
  );
}
