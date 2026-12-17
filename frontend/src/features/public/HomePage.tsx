import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import {
  ActivityIcon,
  ArrowRightIcon,
  BarChartIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  CheckSquareIcon,
  FileTextIcon,
  ShieldIcon,
  TrendingUpIcon,
  UsersIcon,
} from '../../components/ui/Icons';
import { useHealthStatus } from '../../hooks/useHealthStatus';

const features = [
  {
    title: 'Gestión centralizada de clientes',
    description:
      'Unifica perfiles, historial de interacciones, asignaciones comerciales y visibilidad controlada por cliente.',
    icon: <BuildingIcon className="h-5 w-5" />,
  },
  {
    title: 'Pipeline y oportunidades de venta',
    description:
      'Controla cada etapa comercial desde el primer contacto hasta el cierre ganado o perdido con trazabilidad clara.',
    icon: <TrendingUpIcon className="h-5 w-5" />,
  },
  {
    title: 'Tareas y seguimiento operativo',
    description:
      'Organiza prioridades, fechas límite, responsables y registro cronológico de llamadas, correos y reuniones.',
    icon: <CheckSquareIcon className="h-5 w-5" />,
  },
  {
    title: 'Roles y permisos granulares (RBAC)',
    description:
      'Principio de mínimo privilegio validado en el servidor con verificación estricta de propiedad de recursos.',
    icon: <ShieldIcon className="h-5 w-5" />,
  },
  {
    title: 'Reportes e indicadores por perfil',
    description:
      'Métricas ejecutivas para dirección, seguimiento comercial para empleados y resumen personal para clientes.',
    icon: <BarChartIcon className="h-5 w-5" />,
  },
  {
    title: 'Auditoría inmutable de operaciones',
    description:
      'Cada cambio administrativo, de permisos o de seguridad queda registrado para trazabilidad y cumplimiento.',
    icon: <FileTextIcon className="h-5 w-5" />,
  },
];

const roleCards = [
  {
    role: 'Administrador',
    badgeVariant: 'info' as const,
    summary:
      'Control global sobre usuarios, empleados, clientes, roles, permisos, auditoría y configuración de la plataforma.',
    highlights: [
      'Gestión de usuarios, roles y matriz de permisos',
      'Supervisión de ventas, clientes y reportes globales',
      'Consulta de auditoría y configuración del sistema',
    ],
    to: '/admin',
    icon: <UsersIcon className="h-5 w-5" />,
  },
  {
    role: 'Empleado',
    badgeVariant: 'success' as const,
    summary:
      'Espacio operativo optimizado para gestionar clientes asignados, oportunidades comerciales, tareas y actividades.',
    highlights: [
      'Cartera aislada exclusivamente a clientes asignados',
      'Seguimiento de oportunidades y registro de interacciones',
      'Gestión diaria de tareas y metas comerciales',
    ],
    to: '/employee',
    icon: <BriefcaseIcon className="h-5 w-5" />,
  },
  {
    role: 'Cliente',
    badgeVariant: 'neutral' as const,
    summary:
      'Portal autoservicio privado con acceso restringido únicamente a la información y actividades de su propia cuenta.',
    highlights: [
      'Consulta y actualización de datos permitidos del perfil',
      'Historial de actividades visibles y notificaciones',
      'Aislamiento estricto anti-IDOR validado en backend',
    ],
    to: '/client',
    icon: <ActivityIcon className="h-5 w-5" />,
  },
];

const securityPillars = [
  'Autorización verificada en cada endpoint NestJS (nunca solo en frontend).',
  'Hashing Argon2id de contraseñas y sesiones con refresh tokens rotatorios en cookies HttpOnly.',
  'Validación estricta de DTOs, rate limiting, cabeceras Helmet y CORS controlado.',
  'Identificadores UUID y políticas de ownership para impedir acceso cruzado entre clientes.',
];

export function HomePage() {
  const { data: health, loading, error } = useHealthStatus();

  return (
    <div className="bg-[#08080a]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_60%)]"
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="info">Arquitectura Monolito Modular</Badge>
              {loading ? (
                <Badge variant="neutral">Verificando API...</Badge>
              ) : health?.status === 'ok' ? (
                <Badge variant="success" dot>
                  Backend y PostgreSQL operativos
                </Badge>
              ) : (
                <Badge variant="warning" dot>
                  {error ? 'API sin conexión' : 'Base de datos degradada'}
                </Badge>
              )}
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Gestiona tus clientes, ventas y operaciones desde un CRM diseñado para escalar.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Centraliza el ciclo comercial completo con interfaces dedicadas para administradores,
              empleados y clientes, respaldadas por seguridad RBAC en servidor, PostgreSQL y
              auditoría de extremo a extremo.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/login"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                Iniciar sesión
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                to="/admin"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                Explorar paneles
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="border-white/[0.10] bg-[#111113] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div>
                  <p className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
                    Estado técnico en vivo
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">Plataforma CRM · API v1</p>
                </div>
                <Badge variant={health?.status === 'ok' ? 'success' : 'warning'} dot>
                  {loading ? 'Comprobando' : health?.status === 'ok' ? 'Saludable' : 'Degradado'}
                </Badge>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3.5 text-sm">
                <div className="rounded-xl border border-white/[0.07] bg-[#161619] p-3.5">
                  <dt className="text-xs text-zinc-500">Servicio Backend</dt>
                  <dd className="mt-1 font-semibold text-white">
                    {loading ? '...' : (health?.service ?? 'No disponible')}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#161619] p-3.5">
                  <dt className="text-xs text-zinc-500">PostgreSQL</dt>
                  <dd className="mt-1 font-semibold text-white">
                    {loading ? '...' : health?.database === 'up' ? 'Conectada' : 'Sin conexión'}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#161619] p-3.5">
                  <dt className="text-xs text-zinc-500">Entorno</dt>
                  <dd className="mt-1 font-semibold text-white capitalize">
                    {loading ? '...' : (health?.environment ?? '—')}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#161619] p-3.5">
                  <dt className="text-xs text-zinc-500">Arquitectura</dt>
                  <dd className="mt-1 font-semibold text-white">4 Capas · RBAC</dd>
                </div>
              </dl>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
                >
                  {error}
                </p>
              )}
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="caracteristicas" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
            Capacidades del CRM
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Módulos independientes con responsabilidades claras
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Cada dominio de negocio se construye con separación estricta entre presentación,
            aplicación, dominio e infraestructura para facilitar el mantenimiento y las pruebas.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="transition-colors hover:border-white/[0.15]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-200">
                {feature.icon}
              </div>
              <h3 className="mt-4 text-base font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Role Portals */}
      <section id="roles" className="border-y border-white/[0.07] bg-[#0b0b0d]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
              Interfaces según perfil
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Tres experiencias dedicadas bajo un mismo sistema visual
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Navegación, vistas y permisos adaptados al rol de cada usuario con control de acceso
              validado en el servidor.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {roleCards.map((item) => (
              <Card
                key={item.role}
                className="flex flex-col justify-between transition-colors hover:border-white/[0.15]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-200">
                      {item.icon}
                    </span>
                    <Badge variant={item.badgeVariant}>{item.role}</Badge>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">Portal de {item.role}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{item.summary}</p>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-300">
                    {item.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={item.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-white transition-colors hover:text-zinc-300"
                >
                  Acceder a {item.role}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="seguridad" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="border-white/[0.10] bg-[#111113] p-8 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-5">
              <Badge variant="info">Seguridad por diseño</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Principio de mínimo privilegio desde el primer día
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400">
                La interfaz ofrece una navegación limpia por rol, mientras el backend NestJS valida
                autenticación, permisos y propiedad de cada recurso en cada solicitud HTTP.
              </p>
            </div>

            <ul className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {securityPillars.map((pillar) => (
                <li
                  key={pillar}
                  className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#161619] p-4 text-sm text-zinc-300"
                >
                  <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-100" />
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </section>
    </div>
  );
}
