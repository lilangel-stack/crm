# Arquitectura del Sistema — CRM Monolito Modular

## 1. Arquitectura general

```mermaid
flowchart TB
    Browser["Navegador Web (Visitante / Cliente / Empleado / Admin)"]
    FE["Frontend SPA (React + TypeScript + React Router + Tailwind CSS)"]
    API["API REST NestJS (/api/v1) - Helmet, CORS, Throttler, ValidationPipe, Global Guards"]

    subgraph MONOLITH["Backend: Monolito Modular (NestJS)"]
        direction TB
        subgraph CORE["Nucleo Transversal"]
            AUTH["Auth Module"]
            RBAC["Roles y Permissions Modules"]
            USERS["Users Module"]
            AUDIT["Audit Module"]
            SETTINGS["Settings Module"]
            NOTIF["Notifications Module"]
        end
        subgraph DOMAIN["Modulos de Negocio CRM"]
            EMP["Employees Module"]
            CUST["Customers Module"]
            SALES["Sales Module"]
            TASKS["Tasks Module"]
            ACT["Activities Module"]
        end
        subgraph READ["Agregacion y Analitica"]
            REP["Reports y Dashboards Module"]
        end
    end

    PRISMA["Prisma ORM (DatabaseModule)"]
    DB[("PostgreSQL (Docker)")]

    Browser --> FE
    FE -->|"HTTP/JSON + Bearer JWT + HttpOnly Refresh Cookie"| API
    API --> CORE
    API --> DOMAIN
    API --> READ
    CORE --> PRISMA
    DOMAIN --> PRISMA
    READ --> PRISMA
    PRISMA --> DB
```

## 2. Arquitectura por capas en cada módulo

```mermaid
flowchart LR
    REQ["HTTP Request"] --> MW["requestIdMiddleware + Helmet + CORS"]
    MW --> GUARD["Guards (Throttler / Auth / Permissions)"]
    GUARD --> CTRL["Presentation: Controller + DTO Validation"]
    CTRL --> UC["Application: Use Case / Service"]
    UC --> DOM["Domain: Entities, Rules y Repository Ports"]
    DOM -.->|"Dependency Inversion"| INFRA["Infrastructure: Prisma Repositories"]
    INFRA --> PG[("PostgreSQL")]
```

## 3. Grafo acíclico de dependencias entre módulos (DAG)

```mermaid
flowchart TD
    REPORTS["reports / dashboards"] --> SALES["sales"]
    REPORTS --> TASKS["tasks"]
    REPORTS --> ACTIVITIES["activities"]
    REPORTS --> CUSTOMERS["customers"]
    REPORTS --> EMPLOYEES["employees"]
    REPORTS --> USERS["users"]

    SALES --> CUSTOMERS
    SALES --> EMPLOYEES
    TASKS --> CUSTOMERS
    TASKS --> SALES
    TASKS --> USERS
    ACTIVITIES --> CUSTOMERS
    ACTIVITIES --> SALES
    ACTIVITIES --> USERS

    CUSTOMERS --> EMPLOYEES
    CUSTOMERS --> USERS
    EMPLOYEES --> USERS

    AUTH["auth"] --> USERS
    AUTH --> ROLES["roles"]
    USERS --> ROLES
    ROLES --> PERMISSIONS["permissions"]

    AUTH --> AUDIT["audit"]
    USERS --> AUDIT
    ROLES --> AUDIT
    CUSTOMERS --> AUDIT
    SALES --> AUDIT
    SETTINGS["settings"] --> AUDIT

    TASKS --> NOTIF["notifications"]
    CUSTOMERS --> NOTIF
    SALES --> NOTIF
```

## 4. Modelo Entidad-Relación objetivo

```mermaid
erDiagram
    USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : assigned_to
    ROLE ||--o{ ROLE_PERMISSION : grants
    PERMISSION ||--o{ ROLE_PERMISSION : included_in
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ PASSWORD_RESET_TOKEN : requests

    USER ||--o| EMPLOYEE : profile_employee
    USER ||--o| CUSTOMER : portal_account

    EMPLOYEE ||--o{ CUSTOMER_ASSIGNMENT : manages
    CUSTOMER ||--o{ CUSTOMER_ASSIGNMENT : assigned_via

    CUSTOMER ||--o{ OPPORTUNITY : has
    EMPLOYEE ||--o{ OPPORTUNITY : owns

    CUSTOMER ||--o{ TASK : linked_to
    OPPORTUNITY ||--o{ TASK : linked_to
    USER ||--o{ TASK : assigned_to
    USER ||--o{ TASK : created_by

    CUSTOMER ||--o{ ACTIVITY : records
    OPPORTUNITY ||--o{ ACTIVITY : records
    USER ||--o{ ACTIVITY : performed_by

    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ AUDIT_LOG : performs
    USER ||--o{ SYSTEM_SETTING : updates
```

> **Implementación progresiva:** En Fase 2 se ha creado la tabla inicial `system_settings` junto con el módulo `health` para verificar extremo a extremo NestJS + Prisma + PostgreSQL. El resto de entidades se incorporará mediante migraciones incrementales en las Fases 4 a 8.
