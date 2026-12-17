# Contratos API — Ventas (Oportunidades), Tareas y Actividades (Fase 7)

Prefijo base: `/api/v1` · Swagger interactivo en desarrollo: `http://localhost:3000/api/docs`

## 1. Oportunidades de Venta (`/opportunities`)

| Método | Ruta | Permiso / Regla de alcance | Descripción |
|---|---|---|---|
| `GET` | `/opportunities` | `sales:read` (`ADMIN`: todas; `EMPLOYEE`: propias o de clientes asignados; `CLIENT`: `403`) | Lista paginada filtrable por `search`, `stage` y `customerId`. |
| `GET` | `/opportunities/:id` | `sales:read` + alcance | Detalle de oportunidad con verificación de pertenencia/asignación. |
| `POST` | `/opportunities` | `sales:manage` + alcance | Crea oportunidad con moneda por defecto desde `SystemSetting` (`default_currency`) y auditoría (`OPPORTUNITY_CREATED`). |
| `PATCH` | `/opportunities/:id` | `sales:manage` + alcance | Actualiza etapa/monto/probabilidad; al cerrar como `WON` o `LOST` registra `closedAt` automáticamente (auditado). |

## 2. Tareas (`/tasks`)

| Método | Ruta | Permiso / Regla de alcance | Descripción |
|---|---|---|---|
| `GET` | `/tasks` | `tasks:read` (`ADMIN`: todas; `EMPLOYEE`: propias/creadas/clientes asignados; `CLIENT`: solo asignadas a sí mismo) | Lista paginada filtrable por `search`, `status`, `priority` y `customerId`. |
| `POST` | `/tasks` | `tasks:manage` | Crea tarea (asignada por defecto al creador) validando alcance del cliente si se vincula. |
| `PATCH` | `/tasks/:id` | `tasks:manage` + alcance | Actualiza estado/prioridad/fecha y gestiona automáticamente `completedAt`. |

## 3. Actividades e Interacciones (`/activities`)

| Método | Ruta | Permiso / Privacidad | Descripción |
|---|---|---|---|
| `GET` | `/activities` | `activities:read` | `ADMIN`: todas; `EMPLOYEE`: clientes asignados; `CLIENT`: **únicamente actividades propias con `isVisibleToClient === true`** (notas internas estrictamente ocultas). |
| `POST` | `/activities` | `activities:create` + alcance | Registra llamada, correo, reunión, nota o cambio de estado (`isVisibleToClient` en `false` por defecto). |
