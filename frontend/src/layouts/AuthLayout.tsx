import { Link, Outlet } from 'react-router-dom';
import { CheckCircleIcon, ShieldIcon } from '../components/ui/Icons';

const highlights = [
  'Control de acceso granular RBAC verificado en cada endpoint.',
  'Aislamiento estricto de datos y validación de propiedad por cliente.',
  'Auditoría inmutable de operaciones administrativas y comerciales.',
];

export function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-12">
      <aside className="hidden flex-col justify-between bg-slate-950 p-10 text-slate-100 lg:col-span-5 lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldIcon className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-sm font-bold tracking-tight text-white">CRM Ventas</span>
            <span className="block text-xs text-slate-400">Plataforma Empresarial</span>
          </div>
        </Link>

        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wider text-blue-400 uppercase">
              Acceso seguro por rol
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Centraliza clientes, ventas y operaciones en un solo entorno confiable.
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Diseñado con arquitectura de monolito modular, sesiones seguras y separación estricta
              de privilegios para administradores, empleados y clientes.
            </p>
          </div>

          <ul className="space-y-3 text-sm text-slate-300">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          Sesiones JWT + Refresh Token rotatorio HttpOnly · RBAC verificado en servidor.
        </p>
      </aside>

      <div className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:col-span-7">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-900 lg:hidden"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <ShieldIcon className="h-4 w-4" />
            </span>
            CRM Ventas
          </Link>
          <Link
            to="/"
            className="ml-auto text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            ← Volver a la página pública
          </Link>
        </div>

        <main className="mx-auto my-8 w-full max-w-md">
          <Outlet />
        </main>

        <p className="text-center text-xs text-slate-400">
          CRM Ventas · Protección de sesiones y validación en servidor.
        </p>
      </div>
    </div>
  );
}
