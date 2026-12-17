
# CRM System — Modular Monolith

> Sistema de gestión de relaciones con clientes (CRM), desarrollado con arquitectura de **monolito modular**, diseñado para centralizar la administración de clientes, usuarios, ventas, tareas, actividades y reportes desde una única plataforma.

## Tabla de contenido

- [1. Descripción](#1-descripción)
- [2. Objetivos](#2-objetivos)
- [3. Funcionalidades](#3-funcionalidades)
- [4. Roles y permisos](#4-roles-y-permisos)
- [5. Flujo del sistema](#5-flujo-del-sistema)
- [6. Arquitectura](#6-arquitectura)
- [7. Tecnologías](#7-tecnologías)
- [8. Estructura del proyecto](#8-estructura-del-proyecto)
- [9. Modelo de datos](#9-modelo-de-datos)
- [10. Seguridad](#10-seguridad)
- [11. API REST](#11-api-rest)
- [12. Testing](#12-testing)
- [13. Instalación](#13-instalación)
- [14. Roadmap](#14-roadmap)

---

## 1. Descripción

CRM System es una aplicación web que permite administrar la relación de una organización con sus clientes desde una plataforma centralizada.

El sistema contará con una página pública de inicio, autenticación y diferentes dashboards dependiendo del rol del usuario.

La aplicación tendrá tres perfiles principales:

- **Cliente:** podrá consultar su información, actividades y servicios.
- **Empleado:** podrá gestionar clientes, tareas y procesos comerciales según sus permisos.
- **Administrador:** tendrá control sobre los usuarios, roles, permisos, módulos y configuraciones del sistema.

El backend estará construido utilizando una arquitectura de **monolito modular**, donde todos los módulos pertenecen a una misma aplicación, pero mantienen responsabilidades independientes.

## 2. Objetivos

- Centralizar la información de clientes.
- Gestionar usuarios y empleados.
- Administrar oportunidades y procesos de ventas.
- Organizar tareas y actividades.
- Generar reportes y estadísticas.
- Implementar control de acceso basado en roles.
- Mantener un historial de las operaciones importantes.
- Garantizar seguridad y escalabilidad a nivel arquitectónico.

## 3. Funcionalidades

### 3.1. Página pública

- Landing page.
- Presentación de la plataforma.
- Información de servicios.
- Características del CRM.
- Formulario de contacto.
- Inicio de sesión.
- Registro de usuarios, si está habilitado.

### 3.2. Autenticación

- Registro de usuarios.
- Inicio y cierre de sesión.
- Recuperación de contraseña.
- Validación de credenciales.
- Protección de rutas.
- Redirección según el rol.
- Gestión de sesiones.

### 3.3. Dashboard del cliente

- Panel principal.
- Consulta de información personal.
- Edición de perfil.
- Historial de actividades.
- Consulta de solicitudes y servicios.
- Notificaciones.
- Configuración de cuenta.

### 3.4. Dashboard del empleado

- Gestión de clientes asignados.
- Seguimiento comercial.
- Registro de actividades.
- Administración de tareas.
- Consulta de oportunidades.
- Indicadores de rendimiento.

### 3.5. Módulo administrativo

El administrador tendrá acceso exclusivo a las funcionalidades de gestión global.

- Dashboard administrativo.
- Gestión de usuarios.
- Gestión de empleados.
- Gestión de clientes.
- Administración de roles.
- Administración de permisos.
- Gestión de ventas.
- Reportes y estadísticas.
- Auditoría del sistema.
- Configuración general.

### 3.6. Módulos adicionales

| Módulo | Funcionalidad |
|---|---|
| Clientes | Administración de clientes |
| Ventas | Gestión de oportunidades |
| Tareas | Asignación y seguimiento |
| Actividades | Registro de interacciones |
| Calendario | Eventos y reuniones |
| Notificaciones | Alertas del sistema |
| Reportes | Estadísticas e indicadores |
| Archivos | Gestión documental |
| Auditoría | Registro de operaciones |

## 4. Roles y permisos

Se utilizará RBAC (Role-Based Access Control).

| Funcionalidad | Cliente | Empleado | Admin |
|---|---|---|---|
| Consultar perfil propio | Sí | Sí | Sí |
| Consultar clientes | No | Asignados | Todos |
| Crear clientes | No | Según permisos | Sí |
| Gestionar ventas | No | Según permisos | Sí |
| Gestionar tareas | Propias | Sí | Sí |
| Gestionar usuarios | No | No | Sí |
| Gestionar roles | No | No | Sí |
| Consultar auditoría | No | Según permisos | Sí |
| Configuración global | No | No | Sí |

La autorización deberá validarse en el backend. Ocultar opciones en el frontend no es suficiente para proteger los recursos.

## 5. Flujo del sistema

```mermaid
flowchart TD
    A[Visitante] --> B[Landing Page]
    B --> C{Acción}
    C -->|Login| D[Autenticación]
    C -->|Registro| E[Registro]
    E --> D
    D --> F[Validar usuario]
    F --> G{Consultar rol}
    G -->|Cliente| H[Dashboard Cliente]
    G -->|Empleado| I[Dashboard Empleado]
    G -->|Admin| J[Dashboard Administrador]
```

## 6. Arquitectura

### 6.1. Arquitectura monolítica modular

El backend estará organizado mediante módulos independientes dentro de una sola aplicación.

Cada módulo tendrá responsabilidades específicas y separación por capas.

Características:

- Una sola aplicación backend.
- Una API REST centralizada.
- Módulos organizados por dominios.
- Base de datos PostgreSQL compartida.
- Comunicación interna mediante servicios.
- Separación de responsabilidades.
- Despliegue centralizado.

### 6.2. Diagrama de arquitectura

```mermaid
flowchart TB
    U[Usuarios] --> F[Frontend React]
    F --> API[API REST NestJS]

    subgraph BACKEND["Monolito Modular"]
        API --> AUTH[Auth Module]
        API --> USERS[Users Module]
        API --> CLIENTS[Customers Module]
        API --> SALES[Sales Module]
        API --> TASKS[Tasks Module]
        API --> REPORTS[Reports Module]
        API --> NOTIFICATIONS[Notifications Module]
        API --> ADMIN[Admin Module]
    end

    AUTH --> DB[(PostgreSQL)]
    USERS --> DB
    CLIENTS --> DB
    SALES --> DB
    TASKS --> DB
    REPORTS --> DB
    NOTIFICATIONS --> DB
    ADMIN --> DB
```

### 6.3. Arquitectura por capas

Cada módulo podrá organizarse mediante:

- **Presentation:** controladores y DTO.
- **Application:** casos de uso y servicios de aplicación.
- **Domain:** entidades y reglas de negocio.
- **Infrastructure:** persistencia e integraciones externas.

## 7. Tecnologías

| Tecnología | Uso |
|---|---|
| React | Frontend |
| TypeScript | Lenguaje principal |
| React Router | Navegación |
| NestJS | Backend |
| PostgreSQL | Base de datos |
| Prisma ORM | Acceso a datos |
| Redis | Caché opcional |
| JWT / Sessions | Autenticación |
| Docker | Contenedores |
| Jest | Testing |
| Supertest | Pruebas de integración |
| Playwright | Pruebas E2E |
| Git y GitHub | Control de versiones |

## 8. Estructura del proyecto

```text
crm-system/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   ├── client/
│   │   │   ├── employee/
│   │   │   └── admin/
│   │   ├── layouts/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   └── types/
│   │
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── roles/
│   │   │   ├── permissions/
│   │   │   ├── customers/
│   │   │   ├── employees/
│   │   │   ├── sales/
│   │   │   ├── tasks/
│   │   │   ├── activities/
│   │   │   ├── calendar/
│   │   │   ├── notifications/
│   │   │   ├── reports/
│   │   │   └── audit/
│   │   │
│   │   ├── common/
│   │   ├── config/
│   │   ├── database/
│   │   ├── app.module.ts
│   │   └── main.ts
│   │
│   └── package.json
│
├── docs/
│   ├── architecture/
│   ├── diagrams/
│   └── decisions/
│
├── docker-compose.yml
├── .env.example
└── README.md
```

### Ejemplo de estructura interna de un módulo

```text
customers/
├── application/
│   ├── use-cases/
│   └── dto/
├── domain/
│   ├── entities/
│   ├── repositories/
│   └── rules/
├── infrastructure/
│   └── persistence/
└── presentation/
    └── customers.controller.ts
```

## 9. Modelo de datos

Entidades principales:

| Entidad | Descripción |
|---|---|
| User | Usuarios del sistema |
| Role | Roles |
| Permission | Permisos |
| UserRole | Relación usuario-rol |
| RolePermission | Relación rol-permiso |
| Customer | Clientes |
| Employee | Empleados |
| CustomerAssignment | Asignación de clientes |
| Opportunity | Oportunidades comerciales |
| Task | Tareas |
| Activity | Actividades |
| Event | Eventos |
| Notification | Notificaciones |
| Attachment | Archivos |
| AuditLog | Auditoría |

### Relaciones principales

```mermaid
erDiagram
    USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : assigned
    ROLE ||--o{ ROLE_PERMISSION : grants
    PERMISSION ||--o{ ROLE_PERMISSION : contains
    USER ||--o| EMPLOYEE : may_be
    USER ||--o| CUSTOMER : may_be
    EMPLOYEE ||--o{ CUSTOMER_ASSIGNMENT : manages
    CUSTOMER ||--o{ CUSTOMER_ASSIGNMENT : assigned
    CUSTOMER ||--o{ OPPORTUNITY : has
    CUSTOMER ||--o{ ACTIVITY : has
    CUSTOMER ||--o{ TASK : relates_to
    USER ||--o{ AUDIT_LOG : performs
```

## 10. Seguridad

La seguridad será implementada principalmente desde el backend.

- Hash de contraseñas con Argon2id o bcrypt.
- Autenticación mediante sesiones seguras o JWT.
- Guards para proteger endpoints.
- Control de acceso RBAC.
- Validación de DTO.
- Protección de información privada.
- Rate limiting.
- CORS configurado.
- Gestión segura de variables de entorno.
- Auditoría de operaciones sensibles.
- Protección contra acceso a información de otros clientes.

**Importante:** los permisos deberán validarse en cada endpoint protegido, independientemente de las restricciones visuales del frontend.

## 11. API REST

Prefijo:

`/api/v1`

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /auth/register | Registrar usuario |
| POST | /auth/login | Iniciar sesión |
| POST | /auth/logout | Cerrar sesión |
| GET | /auth/me | Usuario autenticado |
| GET | /users | Listar usuarios |
| POST | /users | Crear usuario |
| GET | /customers | Listar clientes |
| POST | /customers | Crear cliente |
| GET | /customers/:id | Consultar cliente |
| PATCH | /customers/:id | Actualizar cliente |
| GET | /opportunities | Consultar oportunidades |
| POST | /opportunities | Crear oportunidad |
| GET | /tasks | Consultar tareas |
| POST | /tasks | Crear tarea |
| GET | /reports/overview | Consultar estadísticas |
| GET | /admin/audit-logs | Consultar auditoría |

Todos los endpoints deberán validar autenticación, autorización y propiedad de los recursos según corresponda.

## 12. Testing

Se implementarán diferentes niveles de pruebas:

### Unit Testing
- Servicios.
- Casos de uso.
- Reglas de negocio.
- Validaciones.

### Integration Testing
- Repositorios.
- Base de datos.
- Comunicación entre módulos.
- Autenticación y autorización.

### End-to-End Testing
- Registro e inicio de sesión.
- Navegación entre dashboards.
- Gestión de clientes.
- Gestión de usuarios.
- Operaciones administrativas.

### Casos críticos

1. Un cliente no puede acceder al dashboard administrativo.
2. Un empleado no puede modificar roles sin autorización.
3. Un cliente no puede consultar información de otro cliente.
4. Un administrador puede gestionar usuarios.
5. Las acciones administrativas quedan registradas.
6. Los endpoints privados rechazan peticiones no autenticadas.

## 13. Instalación

### Requisitos

- Node.js LTS.
- npm.
- PostgreSQL.
- Git.
- Docker (recomendado).

### Configuración

1. Copiar las plantillas de entorno (sin subir los `.env` reales a Git):
   - `.env.example` → `.env` (Docker Compose)
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env` *(opcional en desarrollo)*
2. Levantar PostgreSQL (desarrollo en `5432`, pruebas en `5433`) y Mailpit (`8025`):
   ```powershell
   docker compose up -d
   ```
3. Instalar dependencias:
   ```powershell
   npm.cmd --prefix backend install
   npm.cmd --prefix frontend install
   npm.cmd --prefix e2e install
   ```
4. Generar cliente Prisma, ejecutar migraciones y sembrar roles/permisos base:
   ```powershell
   npm.cmd --prefix backend run prisma:generate
   npm.cmd --prefix backend run prisma:migrate
   npm.cmd --prefix backend run prisma:seed
   ```
5. Iniciar backend (`http://localhost:3000/api/v1` · Swagger en `/api/docs`) y frontend (`http://localhost:5173`):
   ```powershell
   npm.cmd --prefix backend run start:dev
   npm.cmd --prefix frontend run dev
   ```

Documentación complementaria:
- Arquitectura y diagramas: `docs/architecture/overview.md`
- Base visual Frontend: `docs/architecture/frontend-ui-foundation.md`
- Decisiones arquitectónicas (ADR):
  - `docs/decisions/ADR-001-modular-monolith-and-foundation.md`
  - `docs/decisions/ADR-002-auth-sessions-rbac-audit.md`
  - `docs/decisions/ADR-003-production-packaging-and-hardening.md`
- Contratos de API REST:
  - `docs/api/auth-rbac-api.md`
  - `docs/api/users-employees-settings-api.md`
  - `docs/api/customers-api.md`
  - `docs/api/sales-tasks-activities-api.md`
  - `docs/api/notifications-reports-api.md`
- Estrategia y comandos de pruebas: `docs/testing/testing-strategy.md`

### Despliegue productivo con Docker Compose

```powershell
# Definir variables de entorno requeridas (POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, FRONTEND_URL, JWT_ACCESS_SECRET)
docker compose -f docker-compose.prod.yml up -d --build
```

El contenedor `frontend` (Nginx unprivileged en puerto `8080`) sirve la SPA compilada y redirige `/api/` internamente hacia el monolito modular `backend:3000`.

Ejemplo de variables de entorno (`backend/.env.example`):

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://crm_user:change_me_dev_password@localhost:5432/crm_db?schema=public
FRONTEND_URL=http://localhost:5173
JWT_ACCESS_SECRET=replace_with_a_strong_random_secret_at_least_32_chars_long
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL_DAYS=7
```

No subir secretos ni archivos `.env` reales al repositorio.

## 14. Roadmap

- [x] Análisis de requisitos.
- [x] Diseño de arquitectura.
- [x] Diagramas de arquitectura.
- [x] Diseño del modelo entidad-relación.
- [x] Configuración de React.
- [x] Configuración de NestJS.
- [x] Configuración de PostgreSQL y Prisma.
- [x] Implementación de autenticación.
- [x] Implementación de roles y permisos.
- [x] Desarrollo del dashboard administrativo.
- [x] Gestión de usuarios y empleados.
- [x] Gestión de clientes.
- [x] Desarrollo del dashboard del cliente.
- [x] Gestión de ventas.
- [x] Gestión de tareas y actividades.
- [x] Reportes y estadísticas.
- [x] Auditoría.
- [x] Pruebas unitarias.
- [x] Pruebas de integración.
- [x] Pruebas E2E.
- [x] Docker y CI/CD.
- [x] Empaquetado listo para despliegue productivo (`docker-compose.prod.yml`).

---

## Estado del proyecto

**Estado:** MVP completado (Fases 1 a 9 finalizadas y verificadas). El CRM Monolito Modular cuenta con los 14 módulos/áreas clave operativos de punta a punta, seguridad backend-first (Argon2id, JWT + Refresh Token rotativo en cookie `HttpOnly`, RBAC granular, anti-IDOR, auditoría append-only), dashboards en vivo por rol, pruebas unitarias/integración/E2E automatizadas, empaquetado Docker productivo y CI en GitHub Actions.

Este proyecto busca aplicar buenas prácticas de ingeniería de software, arquitectura modular, seguridad, separación de responsabilidades y desarrollo orientado al dominio.

## Licencia

Por definir.
