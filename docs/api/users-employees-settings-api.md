# Contratos API — Usuarios, Empleados y Configuración General (Fase 5)

Prefijo base: `/api/v1` · Swagger interactivo en desarrollo: `http://localhost:3000/api/docs`

## 1. Gestión de Usuarios (`/users`)

| Método | Ruta | Permiso requerido | Descripción |
|---|---|---|---|
| `GET` | `/users` | `users:read` | Lista paginada (`page`, `limit`, `search`, `status`, `roleCode`). Nunca expone `passwordHash`. |
| `POST` | `/users` | `users:create` | Crea usuario con contraseña cifrada en Argon2id y roles validados (auditado). |
| `PATCH` | `/users/me` | `profile:update:own` | Actualiza `firstName`, `lastName` y `phone` únicamente del usuario autenticado. |
| `GET` | `/users/:id` | `users:read` | Consulta detalle de un usuario por UUID. |
| `PATCH` | `/users/:id` | `users:update` | Actualiza perfil, estado o roles. Revoca sesiones activas al suspender/desactivar o cambiar roles (auditado). |
| `DELETE` | `/users/:id` | `users:delete` | Soft-delete (`deletedAt` + `status=INACTIVE`) con revocación de sesiones; bloquea auto-eliminación (`422`, auditado). |

## 2. Gestión de Empleados (`/employees`)

| Método | Ruta | Permiso requerido | Descripción |
|---|---|---|---|
| `GET` | `/employees` | `employees:read` | Lista paginada con filtros por `search`, `status` y `department`. |
| `GET` | `/employees/:id` | `employees:read` | Consulta detalle laboral y usuario asociado. |
| `POST` | `/employees` | `employees:manage` | Crea perfil `Employee` (creando `User` + rol `EMPLOYEE` en una transacción o vinculando `existingUserId`, auditado). |
| `PATCH` | `/employees/:id` | `employees:manage` | Actualiza departamento, cargo, fecha de ingreso, estado laboral y datos básicos del usuario (auditado). |

## 3. Configuración General (`/settings`)

| Método | Ruta | Acceso / Permiso | Descripción |
|---|---|---|---|
| `GET` | `/settings/public` | `@Public()` | Devuelve mapa clave-valor únicamente de configuraciones marcadas `isPublic: true`. |
| `GET` | `/settings` | `settings:manage` | Lista todos los parámetros del sistema con categoría y metadatos. |
| `PATCH` | `/settings/:key` | `settings:manage` | Actualiza valor (con validación de tipo en claves críticas como `self_registration_enabled` y `default_currency`, auditado). |
