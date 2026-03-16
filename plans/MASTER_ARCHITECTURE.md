# Master Architecture Document

## Construction ERP Multi-Tenant SaaS Platform

### Version 1.0 | Final Synthesis Document

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Overview](#2-system-overview)
3. [Core Design Principles](#3-core-design-principles)
4. [Key Design Decisions](#4-key-design-decisions)
5. [Integration Points](#5-integration-points)
6. [Implementation Roadmap](#6-implementation-roadmap)
7. [Quick Reference](#7-quick-reference)

---

## 1. Executive Summary

### Purpose and Scope

This Master Architecture Document serves as the **single source of truth** for the entire Construction ERP system. It synthesizes all design documents into a comprehensive reference that guides implementation, maintenance, and scaling of the platform.

### Target Audience

- **Technical Architects**: System design decisions and patterns
- **Development Teams**: Implementation guidance and API contracts
- **Project Managers**: Roadmap and dependency planning
- **DevOps Engineers**: Infrastructure and scaling requirements

### Document Overview

This document consolidates seven foundational design documents:

| Source Document | Key Focus Area |
|----------------|----------------|
| [`MULTI_TENANT_ARCHITECTURE.md`](plans/MULTI_TENANT_ARCHITECTURE.md) | High-level architecture, multi-tenancy strategy |
| [`DATABASE_SCHEMA.md`](plans/DATABASE_SCHEMA.md) | Database schema, tenant isolation |
| [`RBAC_DESIGN.md`](plans/RBAC_DESIGN.md) | Role-Based Access Control |
| [`NOTIFICATION_SYSTEM_DESIGN.md`](plans/NOTIFICATION_SYSTEM_DESIGN.md) | Role-aware and relationship-aware notifications |
| [`LEAVE_APPROVAL_WORKFLOW.md`](plans/LEAVE_APPROVAL_WORKFLOW.md) | Leave approval workflow |
| [`SCALABILITY_SECURITY_DESIGN.md`](plans/SCALABILITY_SECURITY_DESIGN.md) | Scalability and security |
| [`API_DESIGN_SPECIFICATION.md`](plans/API_DESIGN_SPECIFICATION.md) | API design examples |

---

## 2. System Overview

### High-Level Architecture Description

The Construction ERP is a **multi-tenant SaaS platform** built on a **layered architecture** with clear separation of concerns.

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        Web[Web Application]
        Mobile[Mobile App]
        API[Third-party APIs]
    end

    subgraph Gateway["API Gateway Layer"]
        NGINX[NGINX Load Balancer]
        RateLimiter[Rate Limiter]
        WAF[Web Application Firewall]
    end

    subgraph Auth["Authentication Layer"]
        JWT[JWT Auth Service]
        OAuth[OAuth 2.0 Provider]
    end

    subgraph App["Application Layer"]
        Controller[REST Controllers]
        Service[Business Services]
        EventHandler[Event Handlers]
    end

    subgraph Domain["Domain Layer"]
        AuthDomain[Auth & Users]
        Organization[Organization]
        Employee[Employee Mgmt]
        Project[Project Mgmt]
        Billing[Billing & Payroll]
        Notification[Notifications]
    end

    subgraph Data["Data Access Layer"]
        Repo[JPA Repositories]
        Cache[Redis Cache]
    end

    subgraph Infra["Infrastructure Layer"]
        DB[(MySQL Primary)]
        Redis[(Redis Cluster)]
        S3[(S3 Storage)]
        MQ[Message Queue]
    end

    Clients --> NGINX
    NGINX --> RateLimiter
    RateLimiter --> WAF
    WAF --> JWT
    JWT --> Controller
    Controller --> Service
    Service --> EventHandler
    Service --> Repo
    Repo --> DB
    Service --> Cache
    Cache --> Redis
    EventHandler --> MQ
```

### Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | Spring Boot | 3.2.2 |
| Language | Java | 17 |
| Database | MySQL | 8.0 |
| Cache | Redis | 7.x |
| Security | Spring Security | 6.x |
| Auth | JWT (jjwt) | 0.12.3 |
| API Doc | SpringDoc OpenAPI | 2.3.0 |
| Build | Maven | 3.9 |
| Migration | Flyway | 10.x |

### Component Diagram (Text-Based)

```
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐                 │
│  │   Web    │  │  Mobile  │  │  3rd Party   │                 │
│  │   App    │  │    App   │  │     APIs     │                 │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘                 │
└───────┼─────────────┼───────────────┼──────────────────────────┘
        │             │               │
        ▼             ▼               ▼
┌─────────────────────────────────────────────────────────────────┐
│                   GATEWAY LAYER                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  NGINX Load Balancer │ WAF │ Rate Limiter │ SSL        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  AUTHENTICATION LAYER                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  JWT Tokens │ Refresh Tokens │ Password (BCrypt)         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Controllers  │  │   Services   │  │Event Handlers│         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │     JPA     │  │    Redis     │  │ Elasticsearch│         │
│  │ Repositories│  │    Cache     │  │    (Future) │         │
│  └──────┬──────┘  └──────┬───────┘  └──────────────┘         │
│         │                │                                      │
└─────────┼────────────────┼──────────────────────────────────────┘
          ▼                ▼
┌─────────────────────────────────────────────────────────────────┐
│                  INFRASTRUCTURE LAYER                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  MySQL   │  │  Redis   │  │    S3    │  │  Kafka   │      │
│  │Primary+Replicas│Cluster│  │ (Future) │  │ (Future) │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Core Design Principles

### 3.1 Multi-Tenancy as Fundamental Design Constraint

Multi-tenancy is the **foundational architectural decision** that influences every aspect of the system:

```mermaid
erDiagram
    TENANT ||--o{ USER : has
    TENANT ||--o{ ORGANIZATION : is
    TENANT ||--o{ PROJECT : owns
    TENANT ||--o{ EMPLOYEE : employs
    TENANT ||--o{ NOTIFICATION : sends

    TENANT {
        uuid id PK
        string name
        string subscription_plan
        datetime subscription_end
        boolean is_active
    }

    USER {
        uuid id PK
        uuid tenant_id FK
        string email
        string password_hash
        string role
        uuid manager_id FK
    }
```

**Implementation**:
- Every tenant-scoped table includes `tenant_id` column
- Hibernate `@Filter` automatically filters queries by tenant
- TenantContext (ThreadLocal) stores current tenant per request
- JWT tokens include `tenant_id` claim

### 3.2 Security by Design

Security is implemented at every layer:

| Layer | Implementation |
|-------|----------------|
| Transport | HTTPS/TLS 1.3 |
| Authentication | JWT + Refresh Tokens |
| Authorization | RBAC + Method-level security (`@PreAuthorize`) |
| Input Validation | Spring Validation + Sanitization |
| Rate Limiting | Token bucket algorithm (Redis) |
| SQL Injection | Parameterized queries (JPA) |
| XSS | Output encoding |
| Secrets | Environment variables + Vault |

### 3.3 Scalability by Design

Target scale: **10,000 → 1,000,000 users** (100x growth)

| Metric | Current | Target | Growth |
|--------|---------|--------|--------|
| Users | 10,000 | 1,000,000 | 100x |
| Concurrent Connections | 1,000 | 50,000 | 50x |
| Requests per Second | 100 | 5,000 | 50x |
| Data Volume (DB) | 10 GB | 500 GB | 50x |

**Scaling Strategies**:
- Stateless application design (JWT)
- Horizontal scaling with Kubernetes
- Database read replicas
- Redis clustering
- Async event processing (Kafka)

### 3.4 Event-Driven Architecture

Components communicate through events for loose coupling:

```mermaid
flowchart LR
    subgraph Producers
        Leave[Leave Service]
        Billing[Billing Service]
    end
    
    subgraph EventBus
        MQ[Message Queue]
    end
    
    subgraph Consumers
        Notif[Notification Worker]
        Audit[Audit Worker]
    end
    
    Leave --> MQ
    Billing --> MQ
    MQ --> Notif
    MQ --> Audit
```

---

## 4. Key Design Decisions

### 4.1 Multi-Tenancy Strategy

**Decision**: Shared Database with Tenant ID (Column-based Isolation)

| Factor | Shared DB | Separate DB | Separate Schema | Verdict |
|--------|-----------|--------------|------------------|---------|
| Cost | Low (1 DB) | High (N DBs) | Medium | ✅ Shared DB |
| Ops Complexity | Low | High | Medium | ✅ Shared DB |
| Data Isolation | Good | Excellent | Excellent | ✅ Shared DB |
| Query Performance | Good | Good | Good | Tie |
| Backup/Restore | Per-tenant possible | Easy per tenant | Easy per tenant | ✅ Shared DB |
| Scaling | Vertical + Sharding | Horizontal | Horizontal | Tie |

**Justification**: Cost-effective, operational simplicity, adequate isolation for construction industry use cases.

### 4.2 RBAC Implementation

**Role Hierarchy**:

```mermaid
flowchart TD
    SUPER[SUPER_ADMIN<br/>Platform Owner] --> ORG[Organization]
    
    subgraph Org1["Organization Level"]
        OWNER[OWNER<br/>Full Access] --> ADMIN[ORG_ADMIN<br/>Admin]
        ADMIN --> PM[PROJECT_MANAGER]
        ADMIN --> HR[HR_MANAGER]
        ADMIN --> ACC[ACCOUNTANT]
        PM --> SUP[SITE_SUPERVISOR]
        SUP --> WRK[WORKER]
        ADMIN --> CLIENT[CLIENT_USER]
    end
    
    ORG --> Org1
```

**Permission Model**: `{resource}:{action}[:{scope}]`
- Examples: `employee:read`, `leave:approve`, `project:create`

**Roles**:

| Role | Scope | Description |
|------|-------|-------------|
| SUPER_ADMIN | Platform | Product owner - system-wide access |
| OWNER | Organization | Full access within organization |
| ORG_ADMIN | Organization | User/role management |
| PROJECT_MANAGER | Organization | Project management |
| HR_MANAGER | Organization | Employee/leave management |
| ACCOUNTANT | Organization | Billing/payroll |
| SITE_SUPERVISOR | Organization/Department | Field operations |
| WORKER | Self | Self-service access |
| CLIENT_USER | External | Limited external access |

### 4.3 Notification System Design

**Architecture**:

```mermaid
flowchart TB
    subgraph Triggers
        Leave[Leave Request]
        OT[Overtime]
        Project[Project]
        Inventory[Inventory]
    end

    subgraph EventBus
        EP[Event Publisher]
        EH[Event Handler]
    end

    subgraph Resolution
        RR[Role Resolver]
        RH[Hierarchy Resolver]
    end

    subgraph Delivery
        WS[WebSocket]
        Email[Email]
    end

    Triggers --> EP
    EP --> EH
    EH --> RR
    EH --> RH
    RR --> WS
    RH --> Email
```

**Recipient Resolution Strategies**:

| Strategy | Description | Use Case |
|----------|-------------|----------|
| ROLE_BASED | All users with specific role | "Notify all Accountants" |
| RELATIONSHIP_BASED | Specific individual via hierarchy | "Notify worker's manager" |
| COMBINED | Both strategies | "Notify manager AND HR" |

**Critical**: Notifications use `employee.manager_id` relationship - NOT all managers.

### 4.4 Leave Workflow Design

**State Machine**:

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> FLAGGED: Request Info
    FLAGGED --> PENDING: Respond
    PENDING --> APPROVED: Final Approver
    PENDING --> REJECTED: Any Rejects
    PENDING --> CANCELLED: Applicant Cancels
    APPROVED --> [*]
    REJECTED --> [*]
```

**Approval Levels by Duration**:

| Leave Duration | Level 1 | Level 2 | Level 3 |
|----------------|---------|---------|---------|
| Short (1-2 days) | Direct Manager | - | - |
| Medium (3-7 days) | Direct Manager | HR Manager | - |
| Long (> 7 days) | Direct Manager | HR Manager | Org Admin |
| Urgent (Any) | Direct Manager | HR Manager | Org Admin |

### 4.5 Database Schema Design

**Core Tables with Tenant Isolation**:

| Table | tenant_id | Key Indexes |
|-------|-----------|-------------|
| organizations | PK | - |
| users | FK | idx_tenant_id + email |
| employees | FK | idx_tenant_id + manager_id |
| leave_requests | FK | idx_tenant_id + status |
| notifications | FK | idx_user_id + is_read |
| projects | FK | idx_tenant_id + status |

**Key Schema Patterns**:
- UUID primary keys (prevent enumeration)
- Soft deletes (`is_deleted` flag)
- Self-referencing employees (`manager_id`)
- Composite indexes for query patterns

### 4.6 Scalability Approach

**Horizontal Scaling Strategy**:

```mermaid
flowchart TB
    subgraph "Application Layer"
        ASG1[App Instance 1]
        ASG2[App Instance 2]
        ASG3[App Instance N]
    end

    subgraph "Data Layer"
        MasterDB[(MySQL Master)]
        Replica1[(Replica 1)]
        Replica2[(Replica 2)]
        Redis1[Redis Cluster]
        Redis2[Redis Cluster]
    end

    ASG1 --> MasterDB
    ASG1 --> Replica1
    ASG2 --> MasterDB
    ASG2 --> Replica2
    ASG3 --> Replica1
    ASG1 --> Redis1
    ASG2 --> Redis2
```

**Thread Safety Patterns**:
- Optimistic locking (`@Version`) for concurrent updates
- Pessimistic locking for financial transactions
- READ_COMMITTED isolation (default)
- Deadlock prevention (consistent table access order)

### 4.7 Security Approach

**JWT Token Structure**:
```json
{
  "sub": "user-email@example.com",
  "tenant_id": "uuid-of-organization",
  "role": "PROJECT_MANAGER",
  "user_id": "uuid-of-user",
  "iat": 1700000000,
  "exp": 1700003600
}
```

**Security Layers**:
1. Network: WAF, Rate Limiting
2. Transport: TLS 1.3
3. Authentication: JWT (15 min) + Refresh Tokens (7 days)
4. Authorization: RBAC with `@PreAuthorize`
5. Data: Tenant isolation, Input validation

---

## 5. Integration Points

### 5.1 How Components Work Together

**Leave Request Flow**:

```mermaid
sequenceDiagram
    participant Emp as Employee
    participant API as Leave API
    participant DB as Database
    participant Notif as Notification
    participant Mgr as Manager

    Emp->>API: Submit Leave Request
    API->>DB: Validate + Save (PENDING)
    API->>Notif: Publish Event
    
    Notif->>DB: Find manager via employee.manager_id
    Notif->>Mgr: Send notification
    
    Mgr->>API: Approve/Reject
    API->>DB: Update status
    API->>Notif: Publish Approval Event
    Notif->>Emp: Notify result
```

### 5.2 Data Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client   │────▶│  API Layer  │────▶│  Service    │
│  (Web/App) │     │ Controllers │     │   Layer     │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                     ┌──────────────────────────┼──────────────────────────┐
                     │                          │                          │
                     ▼                          ▼                          ▼
            ┌──────────────┐         ┌──────────────┐         ┌──────────────┐
            │  Repository  │         │ Event Publisher│        │    Cache    │
            │   (JPA)     │         │   (Async)    │         │   (Redis)   │
            └──────┬───────┘         └──────┬───────┘         └──────┬───────┘
                   │                       │                        │
                   ▼                       ▼                        ▼
            ┌──────────────┐         ┌──────────────┐         ┌──────────────┐
            │    MySQL     │         │  Message Queue│         │    Redis    │
            │  Primary +   │         │   (Kafka)    │         │   Cluster   │
            │  Replicas   │         └──────────────┘         └──────────────┘
            └──────────────┘
```

### 5.3 Event Flow

| Event | Producer | Consumers | Purpose |
|-------|----------|-----------|---------|
| LeaveRequestCreated | Leave Service | Notification, Leave Balance | Trigger approval workflow |
| LeaveRequestApproved | Approval Service | Notification, Leave Balance | Update balance, notify employee |
| EmployeeCreated | Employee Service | Notification | Welcome notification |
| ProjectStatusChanged | Project Service | Notification | Alert stakeholders |

---

## 6. Implementation Roadmap

### Phase 1: Foundation (Months 1-2)

| Task | Priority | Dependencies |
|------|----------|--------------|
| Multi-tenant data model with tenant_id | Critical | - |
| JWT authentication | Critical | - |
| Basic role model | Critical | - |
| Tenant filtering via Hibernate | Critical | - |
| Configure HikariCP connection pooling | Critical | - |
| Implement Redis caching (L1 + L2) | Critical | - |

### Phase 2: Enhanced RBAC (Months 2-3)

| Task | Priority | Dependencies |
|------|----------|--------------|
| Permission entity and tables | High | Phase 1 |
| Role-Permission assignment | High | Phase 1 |
| Method-level security with @PreAuthorize | High | Phase 1 |
| Add manager_id to Employee | High | Phase 1 |
| Permission caching in Redis | High | Phase 1 |

### Phase 3: Workflow Automation (Months 3-4)

| Task | Priority | Dependencies |
|------|----------|--------------|
| Leave approval workflow | High | Phase 2 |
| Hierarchical notifications | High | Phase 2 |
| Event-driven architecture | High | Phase 2 |
| Implement read/write splitting | High | Phase 2 |

### Phase 4: Scalability (Months 4-5)

| Task | Priority | Dependencies |
|------|----------|--------------|
| Database read replicas | Critical | Phase 3 |
| Redis cluster setup | High | Phase 3 |
| Kafka integration | High | Phase 3 |
| Background job processing | Medium | Phase 3 |
| Elasticsearch for search | Medium | - |

### Phase 5: Production Hardening (Months 5-6)

| Task | Priority | Dependencies |
|------|----------|--------------|
| Kubernetes auto-scaling (HPA) | Critical | Phase 4 |
| Monitoring (Prometheus + Grafana) | Critical | Phase 4 |
| CDN integration | High | - |
| S3 file storage | High | - |
| API versioning | Medium | - |

---

## 7. Quick Reference

### Key Tables

| Table | Purpose | Key Column |
|-------|---------|------------|
| organizations | Tenants | id (PK), subscription_plan |
| users | Authentication | tenant_id, email, role |
| employees | HR records | tenant_id, manager_id |
| roles | RBAC | tenant_id, name |
| permissions | RBAC | name (unique) |
| leave_requests | Leave workflow | tenant_id, status, employee_id |
| notifications | Alerts | user_id, is_read, entity_id |

### Key API Endpoints

**Authentication**:
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout

**Users**:
- `POST /api/v1/users` - Create user
- `GET /api/v1/users` - List users
- `GET /api/v1/users/{id}` - Get user
- `PUT /api/v1/users/{id}` - Update user

**Employees**:
- `POST /api/v1/employees` - Create employee
- `GET /api/v1/employees` - List employees
- `GET /api/v1/employees/{id}/subordinates` - Get subordinates

**Leave**:
- `POST /api/v1/leave-requests` - Submit leave
- `GET /api/v1/leave-requests` - List requests
- `POST /api/v1/leave-requests/{id}/approve` - Approve
- `POST /api/v1/leave-requests/{id}/reject` - Reject

**Notifications**:
- `GET /api/v1/notifications` - Get notifications
- `PATCH /api/v1/notifications/{id}/read` - Mark as read

### Key Security Considerations

1. **Tenant Isolation**: Always include `tenant_id` in WHERE clauses
2. **JWT Validation**: Verify signature, expiration, and tenant claims
3. **Permission Checks**: Use `@PreAuthorize` on all endpoints
4. **Input Validation**: Validate and sanitize all user input
5. **Rate Limiting**: Implement per-user rate limits (60 req/min)
6. **Audit Logging**: Log all sensitive operations

### Key Scalability Patterns

| Pattern | Implementation |
|---------|----------------|
| Stateless Auth | JWT tokens (no server-side session) |
| Database Read/Write Splitting | Route reads to replicas |
| Caching | L1 (Caffeine) + L2 (Redis) |
| Async Processing | Event-driven with Kafka |
| Pagination | Always paginate list endpoints |
| Connection Pooling | HikariCP with proper sizing |

---

## Appendix: Quick Command Reference

### Run Development Server
```bash
cd backend
mvn spring-boot:run
```

### Run Tests
```bash
mvn test
```

### Build Production
```bash
mvn clean package -Dprod
```

### Database Migration
```bash
mvn flyway:migrate
```

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024-01-15 | Architecture Team | Initial synthesis |

---

*This document supersedes all previous design documents and serves as the single source of truth for the Construction ERP architecture.*
