# ADR-001: Arquitectura de Monolito Modular y Base Tecnológica del CRM

- **Estado:** Aprobado
- **Fecha:** 2026-12-17
- **Decisores:** Propietario del producto / Arquitectura de Software

## Contexto

Se inicia el desarrollo de un CRM empresarial desde cero que deberá soportar tres perfiles principales (`ADMIN`, `EMPLOYEE`, `CLIENT`), control de acceso RBAC granular con validación de propiedad de recursos, gestión de clientes, ventas, tareas, actividades, notificaciones, reportes, configuración y auditoría.

## Decisiones

### 1. Monolito Modular en 4 capas (NestJS + TypeScript)
- El backend es una única aplicación desplegable dividida en módulos cohesivos por dominio (`src/modules/<modulo>`).
- Cada módulo separa responsabilidades en cuatro capas:
  - `presentation/`: controladores REST y DTOs HTTP (`class-validator` + Swagger).
  - `application/`: casos de uso y servicios públicos exportados.
  - `domain/`: entidades, enums, reglas de negocio e interfaces de repositorio (*ports*), sin dependencias de NestJS ni Prisma.
  - `infrastructure/`: adaptadores concretos de Prisma y servicios externos.
- **Armonización con `README.md`:** los DTOs HTTP se ubican en `presentation/dto/` (siguiendo estrictamente `AGENT.md` §3) para no acoplar la capa `application/` a decoradores HTTP.
- Las dependencias entre módulos forman un grafo acíclico dirigido (DAG); ningún módulo importa repositorios de infraestructura de otro.

### 2. PostgreSQL + Prisma ORM (versión 6.x)
- Base de datos relacional única con migraciones versionadas en `backend/prisma/migrations/`.
- Claves primarias UUID v4 para prevenir enumeración de recursos en endpoints privados y el portal de clientes.
- Convención de nombres `PascalCase` en modelos Prisma mapeados (`@@map` / `@map`) a `snake_case` en PostgreSQL.

### 3. Frontend SPA (React 19 + Vite + TypeScript + Tailwind CSS v4 + React Router)
- Vite se adopta como bundler/dev server (puerto `5173`, coincidiendo con `FRONTEND_URL` en `README.md`) con proxy `/api -> http://localhost:3000` en desarrollo.
- Cliente HTTP centralizado (`frontend/src/services/http-client.ts`) con manejo uniforme de errores (`ApiClientError`), envío de cookies (`credentials: 'include'`) y soporte para inyección de Access Token en memoria (Fase 4).

### 4. Seguridad base y observabilidad desde Fase 2
- Validación fail-fast de variables de entorno con `zod`.
- `ValidationPipe` global (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`).
- `helmet()`, CORS explícito con `FRONTEND_URL` y `credentials: true`, `cookie-parser`, y `ThrottlerGuard` global.
- `requestIdMiddleware` + `GlobalExceptionFilter` uniforme que nunca expone detalles internos de PostgreSQL/Prisma ni stack traces.
- `ResponseEnvelopeInterceptor` estandarizando respuestas exitosas como `{ data, meta? }`.

### 5. Estrategia de correos y herramientas diferidas
- **Correos locales:** Mailpit en `docker-compose.yml` para desarrollo y pruebas de recuperación de contraseña/notificaciones sin dependencia temprana de un proveedor SMTP externo.
- **Redis diferido:** no se introduce en esta etapa porque PostgreSQL + límites en memoria cubren el alcance inicial con menor complejidad operativa. Se incorporará solo cuando el escalado horizontal o colas asíncronas lo justifiquen.

## Consecuencias y trade-offs

- **Positivas:** transacciones ACID locales entre dominios, bajo costo operativo, tipado estricto extremo a extremo sin `any`, pruebas rápidas y una sola base de código auditable.
- **A vigilar:** requiere disciplina en revisiones de código para impedir importaciones cruzadas entre capas `infrastructure/` de módulos distintos y evitar el crecimiento descontrolado del acoplamiento.
