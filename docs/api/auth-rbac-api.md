# Contratos API — Autenticación, RBAC y Auditoría (Fase 4)

Prefijo base: `/api/v1` · Swagger interactivo en desarrollo: `http://localhost:3000/api/docs`

## 1. Endpoints implementados

| Método | Ruta | Acceso / Permiso | Descripción |
|---|---|---|---|
| `POST` | `/auth/login` | `@Public()` + Rate Limit | Valida credenciales, emite Access JWT y cookie `HttpOnly` `crm_refresh_token` |
| `POST` | `/auth/register` | `@Public()` + Rate Limit | Registra cuenta `CLIENT` si `self_registration_enabled === true` |
| `POST` | `/auth/refresh` | `@Public()` (cookie) | Rota refresh token (con detección de reuso por familia) y devuelve nuevo Access JWT |
| `POST` | `/auth/logout` | Autenticado | Revoca sesión en BD, limpia cookie y audita `LOGOUT` |
| `GET` | `/auth/me` | Autenticado | Devuelve perfil actual, roles y permisos efectivos |
| `POST` | `/auth/forgot-password` | `@Public()` + Rate Limit | Genera token temporal de 30 min y envía correo vía `EmailSenderPort` (respuesta genérica) |
| `POST` | `/auth/reset-password` | `@Public()` + Rate Limit | Actualiza contraseña con Argon2id y revoca todas las sesiones activas |
| `GET` | `/permissions` | `roles:read` | Lista el catálogo completo de permisos RBAC |
| `GET` | `/roles` | `roles:read` | Lista roles con sus permisos asignados y conteo de usuarios |
| `GET` | `/roles/:id` | `roles:read` | Obtiene detalle de un rol |
| `POST` | `/roles` | `roles:manage` | Crea un rol personalizado (auditado) |
| `PATCH` | `/roles/:id` | `roles:manage` | Actualiza nombre/descripción del rol (auditado) |
| `DELETE` | `/roles/:id` | `roles:manage` | Elimina rol personalizado sin usuarios asignados (bloquea roles de sistema con `422`) |
| `PUT` | `/roles/:id/permissions` | `roles:manage` | Reemplaza permisos del rol de forma transaccional (auditado) |
| `GET` | `/audit-logs` | `audit:read` | Lista paginada y filtrable (`action`, `entityType`, `actorUserId`) de eventos de auditoría |

## 2. Cuentas iniciales sembradas (solo desarrollo / pruebas)

Ejecutar `npm.cmd --prefix backend run prisma:seed`:

| Rol | Correo | Contraseña por defecto (dev) |
|---|---|---|
| `ADMIN` | `admin@crm.local` | `Admin1234!` |
| `EMPLOYEE` | `empleado@crm.local` | `Empleado1234!` |
| `CLIENT` | `cliente@crm.local` | `Cliente1234!` |

> En producción (`NODE_ENV=production`), `seed.ts` únicamente crea el administrador configurado mediante `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`.
