# Estrategia y Guía de Pruebas

## Niveles de prueba

| Nivel | Ubicación | Herramienta | Comando (Windows PowerShell) |
|---|---|---|---|
| **Unitarias (Backend)** | `backend/src/**/*.spec.ts` | Jest + ts-jest | `npm.cmd --prefix backend run test` |
| **Integración (Backend API)** | `backend/test/integration/*.int-spec.ts` | Jest + Supertest | `npm.cmd --prefix backend run test:int` |
| **End-to-End (Full-Stack)** | `e2e/tests/*.spec.ts` | Playwright | `npm.cmd --prefix e2e run test:e2e` |
| **Typecheck & Lint Backend** | `backend/` | TypeScript + ESLint | `npm.cmd --prefix backend run typecheck` y `npm.cmd --prefix backend run lint` |
| **Typecheck, Lint & Build Frontend** | `frontend/` | TypeScript + ESLint + Vite | `npm.cmd --prefix frontend run typecheck`, `lint`, `build` |

> **Nota para Windows PowerShell:** Si la política de ejecución (`ExecutionPolicy`) bloquea `npm.ps1`, utiliza `npm.cmd` (como en los comandos anteriores) o configura `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`.

## Entorno de base de datos de pruebas

`docker-compose.yml` levanta un servicio dedicado `postgres_test` en el puerto `5433` respaldado por `tmpfs` (en memoria) para ejecutar pruebas de integración con base de datos real sin contaminar los datos de desarrollo (`5432`).

```powershell
docker compose up -d
```

## Escenarios críticos obligatorios (a cubrir progresivamente desde Fase 4)

1. Rechazo `401 Unauthorized` en endpoints protegidos sin sesión válida.
2. Login, refresh rotatorio con cookie `HttpOnly` y logout con revocación real en BD.
3. Redirección basada en rol (`ADMIN`, `EMPLOYEE`, `CLIENT`).
4. Rechazo `403 Forbidden` al intentar acceder a rutas/endpoints fuera de permisos.
5. Protección anti-IDOR: un `CLIENT` nunca puede leer ni modificar datos de otro cliente cambiando el `:id`.
6. Aislamiento de clientes asignados para `EMPLOYEE`.
7. Registro inmutable en `audit_logs` para acciones administrativas y de seguridad.
8. Creación, validación de DTOs y actualización de clientes y entidades de negocio.
