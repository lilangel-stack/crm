# Base Visual Reutilizable y Layouts (Fase 3)

## 1. Sistema de componentes UI (`frontend/src/components/`)

| Componente | Archivo | Uso principal |
|---|---|---|
| `Button` | `ui/Button.tsx` | Variantes `primary`, `secondary`, `outline`, `ghost`, `danger`, tamaños `sm`/`md`/`lg` y estado `loading` |
| `Badge` | `ui/Badge.tsx` | Etiquetas de estado (`neutral`, `info`, `success`, `warning`, `danger`) con indicador `dot` opcional |
| `Card`, `CardHeader` | `ui/Card.tsx` | Contenedores estandarizados para secciones, formularios y módulos |
| `StatCard` | `ui/StatCard.tsx` | Tarjetas KPI con valores tabulares, tendencia e ícono |
| `Input`, `Select`, `Textarea` | `ui/FormControls.tsx` | Controles de formulario accesibles con `label`, `hint`, `error` y `aria-invalid` |
| `DataTable` | `ui/DataTable.tsx` | Tabla genérica tipada con barra de filtros, `TableSkeleton`, `EmptyState` y paginación |
| `Modal` | `ui/Modal.tsx` | Diálogo modal accesible (`role="dialog"`, `aria-modal`, cierre por `Escape` y backdrop) |
| `LoadingState`, `TableSkeleton` | `ui/LoadingState.tsx` | Estados de carga para pantallas y tablas |
| `EmptyState` | `ui/EmptyState.tsx` | Estado vacío reutilizable con acción CTA opcional |
| `ToastProvider`, `useToast` | `feedback/ToastProvider.tsx` | Notificaciones visuales no bloqueantes (`info`, `success`, `warning`, `error`) |

## 2. Layouts diferenciados (`frontend/src/layouts/`)

- **`PublicLayout`:** Barra de navegación pública responsive con indicador en vivo de salud API, accesos a inicio de sesión/registro y pie de página.
- **`AuthLayout`:** Distribución en dos columnas para `/login`, `/register` y `/forgot-password`.
- **`DashboardShell`:** Shell base compartido (Sidebar fijo en escritorio + drawer móvil, Topbar con notificaciones y perfil de usuario) parametrizado por:
  - **`AdminLayout`** (`/admin/*`)
  - **`EmployeeLayout`** (`/employee/*`)
  - **`ClientLayout`** (`/client/*`)

## 3. Reglas de arquitectura frontend

- Las peticiones HTTP nunca se escriben directamente dentro de componentes presentacionales: pasan por `src/services/*` y hooks dedicados en `src/hooks/*`.
- Las rutas privadas (`/admin`, `/employee`, `/client`) están listas como shells visuales y serán protegidas con autenticación real, guards RBAC en backend y `ProtectedRoute`/`RoleRoute` en la **Fase 4**.
