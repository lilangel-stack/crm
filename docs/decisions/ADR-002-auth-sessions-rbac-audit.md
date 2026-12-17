# ADR-002: Estrategia de Autenticación, Sesiones Rotatorias, RBAC y Auditoría

- **Estado:** Aprobado e implementado (Fase 4)
- **Fecha:** 2026-12-17

## Decisiones clave

### 1. Hashing de contraseñas (Argon2id)
- Se utiliza `argon2` (`argon2id`, memoria `19456 KiB`, `timeCost: 2`, `parallelism: 1`) encapsulado tras el puerto `PASSWORD_HASHER_PORT` (`PasswordHasherPort`).
- Ningún endpoint ni consulta de repositorio selecciona o devuelve `passwordHash`.

### 2. Sesiones híbridas (Access JWT en memoria + Refresh Token rotatorio HttpOnly)
- **Access Token (JWT, 15 min):** se almacena exclusivamente en memoria dentro de `AuthProvider` (nunca en `localStorage`) y se envía en la cabecera `Authorization: Bearer <token>`.
- **Refresh Token (opaco de 48 bytes aleatorios, 7 días):** se entrega en cookie `HttpOnly`, `SameSite=Lax`, `Path=/api/v1/auth` (`Secure` en producción) y en PostgreSQL (`refresh_tokens`) solo se almacena su hash `SHA-256` junto a un `familyId`.
- **Detección de reuso:** si se presenta un refresh token ya rotado o revocado, se revoca automáticamente toda la familia (`familyId`) y se registra el evento `REFRESH_TOKEN_REUSE_DETECTED` en `audit_logs`.
- **Recuperación de contraseña:** token de un solo uso hasheado (`password_reset_tokens`, TTL 30 min), respuesta genérica anti-enumeración, despacho mediante `EmailSenderPort` (Mailpit en desarrollo) y revocación inmediata de todas las sesiones activas al completar el cambio.

### 3. Autorización *Fail-Closed* en Backend (Única fuente de verdad)
- `JwtAuthGuard` y `PermissionsGuard` se registran como `APP_GUARD` globales.
- Toda ruta es privada por defecto; solo las rutas explícitamente decoradas con `@Public()` permiten acceso sin autenticación.
- En cada solicitud autenticada se valida en base de datos que el usuario exista, no esté eliminado (`deletedAt: null`), esté `ACTIVE` y se cargan sus roles y permisos vigentes, garantizando revocación inmediata ante cambios hechos por un `ADMIN`.
- Los roles del sistema (`isSystem: true`) no pueden eliminarse y el rol `ADMIN` no puede desprenderse de `roles:read` / `roles:manage`.

### 4. Auditoría inmutable (`audit_logs`)
- Modelo *append-only* que registra eventos de seguridad y cambios administrativos (`LOGIN_SUCCESS`, `LOGIN_FAILED`, `USER_REGISTERED`, `LOGOUT`, `REFRESH_TOKEN_REUSE_DETECTED`, `PASSWORD_RESET_REQUESTED`, `PASSWORD_RESET_COMPLETED`, `ROLE_CREATED`, `ROLE_UPDATED`, `ROLE_DELETED`, `ROLE_PERMISSIONS_UPDATED`).
