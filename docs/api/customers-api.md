# Contratos API — Gestión de Clientes, Asignaciones y Portal de Cliente (Fase 6)

Prefijo base: `/api/v1` · Swagger interactivo en desarrollo: `http://localhost:3000/api/docs`

## 1. Gestión de Clientes (`/customers`)

| Método | Ruta | Permiso / Regla de propiedad (Ownership) | Descripción |
|---|---|---|---|
| `GET` | `/customers` | `customers:read:all` (`ADMIN`) o `customers:read:assigned` (`EMPLOYEE`); `CLIENT` recibe `403` | Lista paginada (`page`, `limit`, `search`, `status`, `type`). Para `EMPLOYEE` filtra en SQL únicamente asignaciones activas (`unassignedAt IS NULL`). |
| `POST` | `/customers` | `customers:create` | Crea cliente (con `userId` opcional/nullable). Si lo crea un `EMPLOYEE` sin alcance global, se auto-asigna en la misma transacción. Auditado (`CUSTOMER_CREATED`). |
| `GET` | `/customers/:id` | `ADMIN` todos; `EMPLOYEE` solo asignados; `CLIENT` solo `customer.userId === currentUser.id` | Rechaza accesos no autorizados con `403 Forbidden` y registra `UNAUTHORIZED_CUSTOMER_ACCESS_ATTEMPT` en `audit_logs`. |
| `PATCH` | `/customers/:id` | `customers:update` + alcance (`ADMIN` cualquiera; `EMPLOYEE` solo asignados; `CLIENT` `403`) | Actualiza datos del cliente con auditoría (`CUSTOMER_UPDATED`). |
| `DELETE` | `/customers/:id` | `customers:delete` (`ADMIN`) | Soft-delete (`deletedAt`) cerrando asignaciones activas y registrando `CUSTOMER_DELETED`. |
| `POST` | `/customers/:id/assignments` | `customers:assign` (`ADMIN`) | Asigna empleado a cliente (con bandera `isPrimary` transaccional). Auditado (`CUSTOMER_ASSIGNED`). |
| `DELETE` | `/customers/:id/assignments/:assignmentId` | `customers:assign` (`ADMIN`) | Finaliza asignación (`unassignedAt = now`) preservando histórico. Auditado (`CUSTOMER_UNASSIGNED`). |

## 2. Portal de Clientes (`/client`)

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| `GET` | `/client/profile` | `profile:read:own` | Resuelve el cliente exclusivamente desde `@CurrentUser().id` (sin parámetros de ID manipulables) e incluye ejecutivo asignado. |
| `PATCH` | `/client/profile` | `profile:update:own` | Actualiza únicamente campos permitidos (`firstName`, `lastName`, `phone`, `companyName`, `address`) sincronizando `User` y `Customer` en una transacción. |
