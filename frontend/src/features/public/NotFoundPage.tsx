import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#08080a] px-6 text-center">
      <p className="text-sm font-semibold tracking-wider text-zinc-500 uppercase">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-white">Página no encontrada</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        La ruta que intentas abrir no existe o ha sido movida.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
