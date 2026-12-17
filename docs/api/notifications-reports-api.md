# API de Notificaciones, Dashboards, Reportes y Cambio de Contraseña

Prefijo base: `/api/v1`  
Todas las rutas requieren autenticación con JWT (`Authorization: Bearer <accessToken>`), envelope estándar `{ data, meta? }` y validación estricta de permisos/propiedad en backend.

---

## 1. Notificaciones (`/api/v1/notifications`)

Las notificaciones están estrictamente aisladas por propietario (`recipientUserId === req.user.id`). Ningún usuario puede consultar ni marcar como leídas notificaciones de otro usuario (`403 Forbidden`).

| Método | Ruta | Permiso / Regla | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/v1/notifications` | Autenticado (propiedad estricta) | Lista paginada (`page`, `limit`, `unreadOnly`) de notificaciones del usuario actual. |
| `GET` | `/api/v1/notifications/unread-count` | Autenticado | Devuelve `{ unreadCount: number }` para el indicador en la barra superior. |
| `PATCH` | `/api/v1/notifications/read-all` | Autenticado | Marca todas las notificaciones no leídas del usuario actual como leídas (`{ updatedCount }`). |
| `PATCH` | `/api/v1/notifications/:id/read` | Autenticado + propiedad | Marca una notificación individual como leída (`404` si no existe, `403` si pertenece a otro usuario). |

### Disparadores automáticos de negocio

- **Asignación de cliente (`POST /api/v1/customers/:id/assignments`):** genera una notificación `CUSTOMER_ASSIGNED` dirigida al `userId` del empleado asignado.
- **Creación de tarea asignada (`POST /api/v1/tasks`):** genera una notificación `TASK_ASSIGNED` dirigida al `assignedToUserId` cuando es distinto del actor que la creó.

---

## 2. Dashboards por Rol (`/api/v1/dashboards`)

| Método | Ruta | Permiso requerido | Datos devueltos |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dashboards/admin` | `audit:read` + `users:read` | KPIs globales (`activeUsers`, `activeEmployees`, `totalCustomers`, `openPipelineAmount`, `wonAmount`, `pendingTasks`, `auditEventsLast24h`), distribución de oportunidades por etapa y últimos registros de auditoría. |
| `GET` | `/api/v1/dashboards/employee` | `customers:read:assigned` | KPIs de cartera del empleado (`assignedCustomers`, `openOpportunities`, `openPipelineAmount`, `wonAmount`, `pendingTasks`), oportunidades por etapa y últimas actividades de sus clientes asignados. |
| `GET` | `/api/v1/dashboards/client` | Autenticado (`CLIENT`) | Información comercial de su propia cuenta (`companyName`, `customerStatus`, ejecutivo principal asignado), KPIs propios (`visibleActivitiesCount`, `unreadNotificationsCount`, `assignedTasksCount`) y únicamente actividades con `isVisibleToClient = true`. |

---

## 3. Reportes y Estadísticas (`/api/v1/reports`)

| Método | Ruta | Permiso requerido | Alcance |
| --- | --- | --- | --- |
| `GET` | `/api/v1/reports/overview` | `reports:read` | Si el actor posee `customers:read:all` (`ADMIN`), devuelve `scope: "global"`. En caso contrario (`EMPLOYEE`), restringe todas las agregaciones a la cartera asignada (`scope: "employee"`). |

Incluye: `totalCustomers`, `totalOpportunities`, `openPipelineAmount`, `wonAmount`, `conversionRatePercent`, `opportunitiesByStage`, `customersByStatus` y `tasksByStatus`.

---

## 4. Cambio de Contraseña Autenticado (`/api/v1/auth/change-password`)

| Método | Ruta | Regla | Comportamiento |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/change-password` | Autenticado | Valida `currentPassword` contra Argon2id (`422` si es incorrecta), actualiza el hash con `newPassword` (mínimo 8 caracteres), revoca todos los `RefreshToken` activos del usuario y registra `PASSWORD_CHANGED` en `AuditLog`. |
