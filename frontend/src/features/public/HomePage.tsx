import { useHealthStatus } from '../../hooks/useHealthStatus';

export function HomePage() {
  const { data, loading, error } = useHealthStatus();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-16">
        <header className="space-y-3">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
            Fase 2 · Base del Proyecto
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            CRM System — Monolito Modular
          </h1>
          <p className="max-w-2xl text-base text-slate-600">
            Plataforma empresarial para la gestión centralizada de clientes, ventas, tareas,
            actividades y auditoría. La base técnica de frontend, backend y persistencia se
            encuentra configurada.
          </p>
        </header>

        <section
          aria-label="Estado de conectividad con el backend"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Estado del servicio API (`/api/v1/health`)
              </h2>
              <p className="text-sm text-slate-500">
                Verificación en tiempo real entre React, NestJS y PostgreSQL.
              </p>
            </div>

            {loading && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                Comprobando...
              </span>
            )}

            {!loading && data?.status === 'ok' && (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                Operativo
              </span>
            )}

            {!loading && (error || data?.status === 'degraded') && (
              <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                Degradado / Sin conexión
              </span>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">API</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {loading ? '...' : data ? data.service : 'No disponible'}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Base de datos
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {loading
                  ? '...'
                  : data
                    ? data.database === 'up'
                      ? 'PostgreSQL activa'
                      : 'Inaccesible'
                    : 'Sin respuesta'}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Entorno</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {loading ? '...' : data ? data.environment : '—'}
              </p>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
