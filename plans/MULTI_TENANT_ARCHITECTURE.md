# Construction ERP Multi-Tenant SaaS Architecture

## 1. High-Level Architecture Overview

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
        MFA[MFA Service]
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
        Search[Elasticsearch]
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
    JWT --> OAuth
    OAuth --> Controller
    Controller --> Service
    Service --> EventHandler
    Service --> Repo
    Repo --> DB
    Service --> Cache
    Cache --> Redis
    EventHandler --> MQ
    MQ --> Notification
```

### Architecture Layers

| Layer | Responsibility | Current Implementation |
|-------|---------------|----------------------|
| Client | UI/UX, API consumption | Spring Boot REST Controllers |
| Gateway | Load balancing, SSL termination, Rate limiting | NGINX + Spring filters |
| Auth | Authentication, Authorization, Token management | JWT + Spring Security |
| Application | Business logic orchestration | Service layer with transactions |
| Domain | Core business entities and rules | JPA Entities |
| Data | Persistence, Caching, Search | JPA + Redis + Elasticsearch |

---

## 2. Multi-Tenancy Strategy

### Selected Approach: Shared Database with Tenant ID (Column-based Isolation)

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

### Justification

| Factor | Shared DB | Separate DB | Separate Schema | Verdict |
|--------|-----------|-------------|-----------------|---------|
| **Cost** | Low (1 DB) | High (N DBs) | Medium | ✅ Shared DB |
| **运维复杂度** | Low | High | Medium | ✅ Shared DB |
| **Data Isolation** | Good (FK + tenant_id) | Excellent | Excellent | ✅ Shared DB |
| **Query Performance** | Good (indexed) | Good | Good | Tie |
| **Backup/Restore** | Per-tenant possible | Easy per tenant | Easy per tenant | ✅ Shared DB |
| **Scaling** | Vertical + Sharding | Horizontal | Horizontal | Tie |
| **Compliance** | Add tenant filter | Best | Best | Tie |

### Implementation in Current Codebase

The codebase already implements **Shared Database with tenant_id column**:

1. **BaseEntity** (`backend/src/main/java/com/construction/erp/common/entity/BaseEntity.java`):
   ```java
   @Column(name = "tenant_id", nullable = false)
   private UUID tenantId;
   
   @FilterDef(name = "tenantFilter", parameters = @ParamDef(name = "tenantId", type = UUID.class))
   @Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
   public abstract class BaseEntity { ... }
   ```

2. **TenantContext** (`backend/src/main/java/com/construction/erp/security/TenantContext.java`):
   ```java
   private static final ThreadLocal<UUID> currentTenant = new ThreadLocal<>();
   ```

3. **JWT Token** includes tenant_id:
   ```java
   // JwtTokenProvider extracts tenantId from JWT
   UUID tenantId = jwtTokenProvider.extractTenantId(jwt);
   TenantContext.setCurrentTenant(tenantId);
   ```

### Tenant Isolation Strategies

1. **Application-Level Filtering**:
   - All queries automatically filtered by tenant_id via Hibernate @Filter
   - TenantContext set per-request from JWT token

2. **Row-Level Security**:
   - Soft delete with `is_deleted` flag per tenant
   - UUID primary keys prevent enumeration attacks

3. **API-Level Enforcement**:
   - Spring Security ensures users can only access their tenant's data
   - Controller-level tenant validation

---

## 3. Database Schema Design

### Core Tables

```sql
-- Organizations (Tenants)
CREATE TABLE organizations (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    address VARCHAR(500),
    phone VARCHAR(20),
    email VARCHAR(100),
    country VARCHAR(50) NOT NULL,
    tax_rate DOUBLE,
    subscription_plan VARCHAR(50),
    subscription_status VARCHAR(20),
    subscription_start_date DATETIME,
    subscription_end_date DATETIME,
    onboarding_date DATETIME,
    currency VARCHAR(10) DEFAULT 'SGD',
    timezone VARCHAR(50) DEFAULT 'Asia/Singapore',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME
);

-- Users (Authentication + RBAC)
CREATE TABLE users (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES organizations(id),
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    user_role VARCHAR(50) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    manager_id UUID REFERENCES users(id),  -- For hierarchical notifications
    profile_image VARCHAR(500),
    reset_password_token VARCHAR(255),
    reset_password_token_expiry BIGINT,
    refresh_token VARCHAR(500),
    refresh_token_expiry BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME,
    INDEX idx_email (email),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_manager_id (manager_id)
);

-- Employees (Linked to Users)
CREATE TABLE employees (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    user_id UUID REFERENCES users(id),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    salary DECIMAL(10,2),
    hire_date DATE NOT NULL,
    termination_date DATE,
    manager_id UUID REFERENCES employees(id),  -- For approval hierarchy
    status VARCHAR(20) DEFAULT 'ACTIVE',
    employment_type VARCHAR(20) DEFAULT 'FULL_TIME',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_manager_id (manager_id),
    INDEX idx_email (email),
    INDEX idx_department (department)
);

-- Roles (Customizable per Tenant)
CREATE TABLE roles (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    is_system_role BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    UNIQUE (tenant_id, name)
);

-- Permissions
CREATE TABLE permissions (
    id UUID PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    resource VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    UNIQUE (name)
);

-- Role-Permission Mapping
CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id),
    permission_id UUID REFERENCES permissions(id),
    PRIMARY KEY (role_id, permission_id)
);

-- User-Role Assignment
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id),
    role_id UUID REFERENCES roles(id),
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- Leave Requests (with Approval Chain)
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL REFERENCES employees(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days INT NOT NULL,
    leave_type VARCHAR(50) NOT NULL,
    reason VARCHAR(500),
    status VARCHAR(20) DEFAULT 'PENDING',
    urgent BOOLEAN DEFAULT FALSE,
    approved_by UUID REFERENCES users(id),
    approved_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_employee_id (employee_id),
    INDEX idx_status (status)
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000),
    type VARCHAR(20) NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL',
    is_read BOOLEAN DEFAULT FALSE,
    read_at DATETIME,
    action_url VARCHAR(500),
    entity_type VARCHAR(50),
    entity_id UUID,
    category VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
);

-- Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(200) NOT NULL,
    description VARCHAR(1000),
    project_code VARCHAR(100) NOT NULL,
    location VARCHAR(500),
    status VARCHAR(30) NOT NULL,
    start_date DATE NOT NULL,
    planned_end_date DATE,
    actual_end_date DATE,
    supervisor_id UUID REFERENCES users(id),
    total_revenue_budget DECIMAL(15,2),
    total_cost_budget DECIMAL(15,2),
    actual_cost DECIMAL(15,2) DEFAULT 0,
    currency_code VARCHAR(3) DEFAULT 'MYR',
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status),
    INDEX idx_supervisor_id (supervisor_id)
);
```

### Indexing Strategy

| Table | Index | Purpose |
|-------|-------|---------|
| users | idx_tenant_id + email | Fast tenant + email lookup |
| users | idx_tenant_id + role | Role-based queries |
| employees | idx_tenant_id + manager_id | Manager-subordinate queries |
| leave_requests | idx_tenant_id + status + created | Approval workflow queries |
| notifications | idx_user_id + is_read + created | User notification feed |
| projects | idx_tenant_id + status | Dashboard queries |

---

## 4. Role-Based Access Control (RBAC)

### Current Role Model

The codebase defines these roles in `UserRole.java`:

```java
public enum UserRole {
    SUPER_ADMIN,      // System-wide (platform owner)
    ORG_ADMIN,        // Company admin
    PROJECT_MANAGER, // Project oversight
    SITE_SUPERVISOR, // Field operations
    ACCOUNTANT,      // Billing/financial
    HR_MANAGER,      // HR operations
    WORKER,          // Field staff
    CLIENT_USER      // External client
}
```

### Enhanced RBAC with Permissions

```mermaid
flowchart LR
    subgraph RoleAssignment
        User1[User] --> Role1[Role]
        User2[User] --> Role2[Role]
    end
    
    subgraph PermissionModel
        Role1 -->|has many| Perm1[Permissions]
        Role2 -->|has many| Perm2[Permissions]
    end
    
    subgraph ResourceAccess
        Perm1 -->|grants| Action1[CREATE/READ/UPDATE/DELETE]
        Perm2 -->|grants| Action2[READ only]
    end
```

### Permission Model Design

```java
// Permission Entity
@Entity
@Table(name = "permissions")
public class Permission {
    @Id
    private UUID id;
    
    @Column(nullable = false)
    private String name;  // e.g., "employee:read", "leave:approve"
    
    @Column(nullable = false)
    private String resource;  // e.g., "employee", "leave", "project"
    
    @Column(nullable = false)
    private String action;  // e.g., "create", "read", "update", "delete", "approve"
    
    @Column
    private String description;
}

// Role Entity with Permissions
@Entity
@Table(name = "roles")
public class Role {
    @Id
    private UUID id;
    
    @Column(nullable = false)
    private String name;
    
    @ManyToMany
    @JoinTable(
        name = "role_permissions",
        joinColumns = @JoinColumn(name = "role_id"),
        inverseJoinColumns = @JoinColumn(name = "permission_id")
    )
    private Set<Permission> permissions;
    
    @Column
    private Boolean isSystemRole;
}

// User Entity with Roles
public class User {
    @ManyToMany
    @JoinTable(
        name = "user_roles",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private Set<Role> roles;
}
```

### Predefined Permission Sets

| Resource | CREATE | READ | UPDATE | DELETE | APPROVE |
|----------|--------|------|--------|--------|---------|
| users | org_admin | all | org_admin | org_admin | - |
| employees | hr_manager | all | hr_manager | hr_manager | - |
| leave_requests | worker | all | - | requester | manager |
| projects | project_manager | all | project_manager | org_admin | - |
| invoices | accountant | all | accountant | org_admin | - |
| payments | accountant | all | accountant | org_admin | accountant |
| reports | project_manager | all | - | - | - |
| settings | org_admin | all | org_admin | - | - |

---

## 5. Notification System Design

### Requirements Addressed

1. **Role-based notifications**: Send to all users of a specific role
2. **Hierarchical approval notifications**: Worker → Manager → HR → Admin
3. **Relationship-aware**: Manager receives subordinate's leave requests
4. **Real-time + Async**: WebSocket + Email + Push

### Architecture

```mermaid
flowchart TB
    subgraph Trigger["Event Triggers"]
        Leave[Leave Request Created]
        OT[Overtime Request]
        Project[Project Status Change]
        Invoice[Invoice Created]
    end

    subgraph EventBus["Event Processing"]
        Event[Domain Event]
        Router[Event Router]
    end

    subgraph Filters["Notification Filters"]
        Role[Role Filter]
        Hierarchy[Hierarchy Filter]
        Pref[User Preference Filter]
    end

    subgraph Delivery["Delivery Channels"]
        WS[WebSocket]
        Email[Email Service]
        Push[Push Notification]
    end

    Trigger --> Event
    Event --> Router
    Router --> Role
    Role --> Hierarchy
    Hierarchy --> Pref
    Pref --> WS
    Pref --> Email
    Pref --> Push
```

### Notification Service Implementation

```java
@Service
public class AdvancedNotificationService {

    /**
     * Notify all users with a specific role
     */
    public void notifyByRole(UUID tenantId, UserRole role, String title, 
                           String message, NotificationType type) {
        List<User> users = userRepository.findByTenantIdAndRoleAndIsDeletedFalse(tenantId, role);
        users.forEach(user -> createNotification(user.getId(), title, message, type));
    }

    /**
     * Notify the direct manager of an employee
     * Used for: Leave requests, Overtime requests
     */
    public void notifyManager(UUID tenantId, UUID employeeId, String title, 
                             String message, NotificationType type) {
        Employee employee = employeeRepository.findById(employeeId)
            .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        
        if (employee.getManagerId() != null) {
            User manager = userRepository.findById(employee.getManagerId())
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            createNotification(manager.getId(), title, message, type);
        }
    }

    /**
     * Notify hierarchy chain: Manager → HR → Admin
     * For high-value or urgent requests
     */
    public void notifyHierarchyChain(UUID tenantId, UUID employeeId, 
                                    List<UserRole> roles, String title, 
                                    String message, NotificationType type) {
        // Get all managers up the chain
        List<User> approvers = getHierarchyApprovers(tenantId, employeeId, roles);
        
        // Filter to unique users and create notifications
        approvers.stream()
            .distinct()
            .forEach(user -> createNotification(user.getId(), title, message, type));
    }

    /**
     * Get hierarchical approvers for an employee
     */
    private List<User> getHierarchyApprovers(UUID tenantId, UUID employeeId, 
                                              List<UserRole> targetRoles) {
        List<User> approvers = new ArrayList<>();
        
        Employee current = employeeRepository.findById(employeeId).orElse(null);
        
        while (current != null && current.getManagerId() != null) {
            User manager = userRepository.findById(current.getManagerId()).orElse(null);
            
            if (manager != null && targetRoles.contains(manager.getRole())) {
                approvers.add(manager);
            }
            
            // Move up the hierarchy
            current = employeeRepository.findById(current.getManagerId()).orElse(null);
        }
        
        // Add Org Admin as final approver
        approvers.addAll(userRepository.findByTenantIdAndRoleAndIsDeletedFalse(
            tenantId, UserRole.ORG_ADMIN));
        
        return approvers;
    }
}
```

### Leave Request Notification Flow

```mermaid
sequenceDiagram
    participant W as Worker
    participant API as Leave API
    participant N as Notification Service
    participant DB as Database
    participant WS as WebSocket
    participant Email as Email Service

    W->>API: Submit Leave Request
    API->>DB: Save Leave Request (PENDING)
    API->>N: Publish LeaveRequestCreatedEvent
    
    rect rgb(240, 248, 255)
        Note over N: Role-Aware + Hierarchy-Aware Notification
    end
    
    N->>DB: Find employee's manager
    DB-->>N: Manager User ID
    N->>N: Filter by approval permissions
    
    N->>DB: Create notification for Manager
    N->>WS: Send real-time notification
    N->>Email: Send email notification
    
    Note over N: If urgent, also notify HR and Admin
```

---

## 6. Leave Approval Workflow

### Workflow Design

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> APPROVED: Manager approves
    PENDING --> REJECTED: Manager rejects
    APPROVED --> APPROVED: HR approves (if multi-level)
    REJECTED --> [*]
    APPROVED --> [*]
```

### Implementation

```java
@Service
public class LeaveApprovalWorkflowService {

    private final LeaveRequestRepository leaveRepository;
    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final EventPublisher eventPublisher;

    @Transactional
    public LeaveRequest submitLeaveRequest(UUID tenantId, UUID employeeId, 
                                           LeaveRequestDTO request) {
        // Create leave request
        LeaveRequest leave = LeaveRequest.builder()
            .employeeId(employeeId)
            .startDate(request.getStartDate())
            .endDate(request.getEndDate())
            .leaveType(request.getLeaveType())
            .reason(request.getReason())
            .urgent(request.getUrgent())
            .status(LeaveRequest.RequestStatus.PENDING)
            .build();
        leave.setTenantId(tenantId);
        
        leave = leaveRepository.save(leave);
        
        // Publish event for notification system
        eventPublisher.publishAsync(new LeaveRequestCreatedEvent(
            tenantId, employeeId, leave.getId(), request.getUrgent()));
        
        return leave;
    }

    @Transactional
    public LeaveRequest approveLeave(UUID leaveId, UUID approverId) {
        LeaveRequest leave = leaveRepository.findById(leaveId)
            .orElseThrow(() -> new ResourceNotFoundException("Leave not found"));
        
        // Verify approver has permission
        if (!canApprove(approverId, leave.getEmployeeId())) {
            throw new UnauthorizedException("Not authorized to approve this request");
        }
        
        leave.setStatus(LeaveRequest.RequestStatus.APPROVED);
        leave.setApprovedBy(approverId);
        leave.setApprovedDate(LocalDate.now());
        
        leave = leaveRepository.save(leave);
        
        // Notify employee
        eventPublisher.publishAsync(new LeaveRequestApprovedEvent(
            leave.getTenantId(), leave.getEmployeeId(), leave.getId()));
        
        return leave;
    }

    /**
     * Check if user can approve leave request
     * Logic: Manager OR HR Manager OR Org Admin
     */
    private boolean canApprove(UUID approverId, UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
            .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        
        User approver = userRepository.findById(approverId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Direct manager
        if (employee.getManagerId() != null && 
            employee.getManagerId().equals(approverId)) {
            return true;
        }
        
        // HR Manager or Admin can approve
        return approver.getRole() == UserRole.HR_MANAGER || 
               approver.getRole() == UserRole.ORG_ADMIN;
    }
}
```

### Approval Hierarchy Rules

| Request Type | Level 1 Approver | Level 2 Approver | Level 3 Approver |
|--------------|-----------------|-------------------|------------------|
| Annual Leave ≤ 3 days | Manager | - | - |
| Annual Leave > 3 days | Manager | HR Manager | - |
| Sick Leave | Manager | - | - |
| Urgent Leave | Manager | HR Manager | Org Admin |
| Unpaid Leave | Manager | HR Manager | Org Admin |
| Extended Leave (> 5 days) | Manager | HR Manager | Org Admin |

---

## 7. Scalability Architecture

### Target Scale: 10K → 1M Users

```mermaid
flowchart TB
    subgraph "Load Balancer Layer"
        LB[NGINX / AWS ALB]
    end

    subgraph "Application Layer"
        ASG1[App Instance 1]
        ASG2[App Instance 2]
        ASG3[App Instance N]
    end

    subgraph "Data Layer"
        subgraph "Read Replicas"
            MasterDB[(MySQL Master)]
            Replica1[(Replica 1)]
            Replica2[(Replica 2)]
        end
        
        subgraph "Cache Layer"
            Redis1[Redis Cluster]
            Redis2[Redis Cluster]
            Redis3[Redis Cluster]
        end
        
        subgraph "Message Queue"
            MQ1[RabbitMQ / Kafka]
            MQ2[RabbitMQ / Kafka]
        end
    end

    LB --> ASG1
    LB --> ASG2
    LB --> ASG3

    ASG1 --> MasterDB
    ASG1 --> Replica1
    ASG1 --> Redis1
    
    ASG2 --> MasterDB
    ASG2 --> Replica2
    ASG2 --> Redis2
    
    ASG3 --> Replica1
    ASG3 --> Redis3
    
    ASG1 --> MQ1
    ASG2 --> MQ2
    ASG3 --> MQ1
```

### Scaling Strategies

| Component | Strategy | Current Implementation | Enhancement Needed |
|-----------|----------|----------------------|-------------------|
| **Application** | Horizontal auto-scaling | Single instance | Add Kubernetes HPA |
| **Database** | Read replicas + Sharding | Single MySQL | Add read replicas |
| **Cache** | Redis Cluster | Single Redis | Add Redis Cluster |
| **Session** | JWT (stateless) | JWT | ✅ Already stateless |
| **Search** | Elasticsearch | Not implemented | Add ES integration |
| **Queue** | Async events | Spring Events | Add Kafka/RabbitMQ |
| **Files** | S3 | Local storage | Add S3 integration |

### Thread Safety & Concurrency

1. **Stateless Design**: All state in JWT + Redis
2. **Database**: 
   - Optimistic locking with `@Version`
   - Pessimistic locking for financial transactions
   -事务隔离级别: READ_COMMITTED
3. **Caching**:
   - Write-through for critical data
   - Cache invalidation on updates

```java
// Optimistic Locking Example
@Entity
public class LeaveRequest {
    @Version
    private Long version;
}

// Pessimistic Locking for Financial Transactions
@Transactional
public void processPayment(UUID paymentId) {
    Payment payment = paymentRepository.findByIdWithLock(paymentId)
        .orElseThrow(...);
    // Process payment
}
```

---

## 8. Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Auth
    participant JWT
    participant Redis

    User->>API: POST /api/auth/login
    API->>Auth: Validate credentials
    Auth->>User: Verify password (BCrypt)
    Auth->>JWT: Generate tokens
    JWT->>Redis: Store refresh token
    JWT-->>User: Access Token + Refresh Token
    
    User->>API: GET /api/employees (with Bearer Token)
    API->>JWT: Validate Access Token
    JWT-->>API: Token valid, extract user + tenant
    API->>API: Check permissions
    API-->>User: Return data
```

### Security Measures

| Layer | Implementation |
|-------|---------------|
| **Transport** | HTTPS/TLS 1.3 |
| **Authentication** | JWT + Refresh Tokens |
| **Authorization** | RBAC + Method-level security |
| **Input Validation** | Spring Validation + Sanitization |
| **Rate Limiting** | Token bucket algorithm (Guava) |
| **SQL Injection** | Parameterized queries (JPA) |
| **XSS** | Output encoding |
| **CSRF** | CSRF tokens (if stateful needed) |
| **Secrets** | Environment variables + Vault |

### JWT Token Structure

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

---

## 9. Technology Stack

### Current Stack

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

### Recommended Enhancements

| Component | Current | Recommended | Reason |
|-----------|---------|-------------|--------|
| Message Queue | Spring Events | Apache Kafka | Better scaling |
| Search | - | Elasticsearch | Full-text search |
| Object Storage | Local | AWS S3 | Production ready |
| Monitoring | - | Prometheus + Grafana | Observability |
| API Gateway | NGINX | Spring Cloud Gateway | Better integration |
| Service Mesh | - | Istio | Advanced routing |

---

## 10. API Design Examples

### Multi-Tenant API Examples

```yaml
# Authentication
/api/auth/login:
  POST:
    summary: User login
    requestBody:
      content:
        application/json:
          schema:
            type: object
            properties:
              email: string
              password: string
    responses:
      200:
        description: Login successful
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AuthResponse'

/api/employees:
  get:
    summary: Get all employees
    security:
      - BearerAuth: []
    parameters:
      - name: X-Tenant-ID
        in: header
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: List of employees (automatically filtered by tenant)

/api/leave-requests:
  post:
    summary: Submit leave request
    security:
      - BearerAuth: []
    requestBody:
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/LeaveRequest'
    responses:
      201:
        description: Leave request created
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LeaveRequestResponse'

/api/leave-requests/{id}/approve:
  post:
    summary: Approve leave request
    security:
      - BearerAuth: []
    parameters:
      - name: id
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Leave request approved
```

---

## 11. Summary of Architectural Decisions

| Decision | Rationale |
|----------|------------|
| **Shared DB with tenant_id** | Cost-effective, operational simplicity, adequate isolation |
| **JWT stateless auth** | Horizontal scaling, no session management |
| **Event-driven notifications** | Decoupling, async processing, scalability |
| **Role + Permission model** | Fine-grained access control |
| **Manager-subordinate hierarchy** | Enables approval workflows |
| **Redis caching** | Performance for frequent queries |
| **Soft deletes** | Data recovery, audit trail |

---

## 12. Implementation Roadmap

### Phase 1: Foundation (Current)
- [x] Multi-tenant data model with tenant_id
- [x] JWT authentication
- [x] Basic role model
- [x] Tenant filtering via Hibernate

### Phase 2: Enhanced RBAC
- [ ] Permission entity and tables
- [ ] Role-Permission assignment UI
- [ ] Method-level security with @PreAuthorize

### Phase 3: Workflow Automation
- [ ] Employee manager relationship
- [ ] Leave approval workflow
- [ ] Hierarchical notifications

### Phase 4: Scalability
- [ ] Database read replicas
- [ ] Redis cluster
- [ ] Message queue integration
- [ ] Elasticsearch for search

### Phase 5: Production Hardening
- [ ] S3 file storage
- [ ] Monitoring & alerting
- [ ] API gateway
- [ ] CDN integration
