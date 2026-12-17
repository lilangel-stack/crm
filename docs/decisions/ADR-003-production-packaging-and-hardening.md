# ADR-003: Empaquetado Productivo, Hardening y CI/CD

- **Estado:** Aceptado
- **Fecha:** 2026-12-17
- **Contexto:** Cierre de Fase 9 del MVP del CRM Monolito Modular (`crmVentas`).

## Decisión

1. **Contenedores multi-stage y no-root (`backend/Dockerfile` y `frontend/Dockerfile`):**
   - El backend usa `node:22-slim` en 4 etapas (`base`, `builder`, `prod-deps`, `runner`), genera el cliente Prisma en tiempo de compilación, omite dependencias de desarrollo en producción, corre bajo el usuario sin privilegios `node` y expone un `HEALTHCHECK` nativo sobre `GET /api/v1/health`.
   - El frontend compila el bundle estático de Vite con `VITE_API_BASE_URL=/api/v1` y lo sirve con `nginxinc/nginx-unprivileged:1.27-alpine` en el puerto `8080`, aplicando encabezados de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), compresión gzip, caché inmutable para `/assets/` y proxy reverso `/api/` hacia `http://backend:3000/api/`.
   - El proxy reverso en el mismo origen elimina la fricción CORS y permite que la cookie `HttpOnly` + `SameSite=Lax` del refresh token funcione con seguridad en producción.

2. **Orquestación productiva sin secretos por defecto (`docker-compose.prod.yml`):**
   - Exige explícitamente las variables críticas (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `FRONTEND_URL`, `JWT_ACCESS_SECRET`) usando sintaxis `${VAR:?mensaje}` para impedir despliegues accidentales con credenciales débiles o de desarrollo.
   - Aísla PostgreSQL y el backend en una red bridge interna (`crm_internal`), exponiendo hacia el exterior únicamente el puerto HTTP de Nginx (`FRONTEND_PORT`).

3. **Pipeline de Integración Continua (`.github/workflows/ci.yml`):**
   - Ejecuta en cada `push` y `pull_request` sobre `main`:
     - **Backend:** formato (`prettier`), tipos (`tsc`), lint (`eslint`), build (`nest build`), pruebas unitarias (`jest`), despliegue de migraciones Prisma y pruebas de integración reales contra un contenedor PostgreSQL 16.
     - **Frontend:** formato, tipos, lint y build productivo de Vite.
     - **E2E:** verificación estricta de tipos de la suite Playwright.

## Consecuencias

- **Positivas:** despliegue reproducible en un único monolito modular, superficie de ataque mínima (usuarios no-root, red interna, encabezados de seguridad), regresión verificada automáticamente antes de integrar cambios.
- **Compromisos:** en producción las migraciones Prisma (`prisma migrate deploy`) deben ejecutarse explícitamente como paso controlado de despliegue (por ejemplo antes de levantar la nueva versión del contenedor backend) en lugar de mutar el esquema automáticamente al arrancar múltiples réplicas.
