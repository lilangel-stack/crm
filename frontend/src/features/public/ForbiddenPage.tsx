import { Link } from 'react-router-dom';
import { ShieldIcon } from '../../components/ui/Icons';

export function ForbiddenPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#08080a] px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-400">
        <ShieldIcon className="h-7 w-7" />
      </div>
      <p className="mt-5 text-sm font-medium text-rose-400">403 · Acceso restringido</p>
      <h1 className="mt-2 text-2xl font-semibold text-white">
        No tienes permisos para ver esta sección
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        Tu cuenta no cuenta con el rol o los permisos necesarios para acceder a este recurso. Si
        necesitas acceso, solicita autorización a un administrador.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
        >
          Volver al inicio
        </Link>
        <Link
          to="/login"
          className="inline-flex h-10 items-center rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          Cambiar de cuenta
        </Link>
      </div>
    </main>
  );
}
