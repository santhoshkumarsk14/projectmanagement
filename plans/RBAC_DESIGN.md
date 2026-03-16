# Role-Based Access Control (RBAC) System Design

## 1. Executive Summary

This document provides a comprehensive design for the Role-Based Access Control (RBAC) system in the multi-tenant Construction ERP. The design builds upon the existing architecture documented in [`MULTI_TENANT_ARCHITECTURE.md`](MULTI_TENANT_ARCHITECTURE.md) and extends the database schema from [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md).

### Design Goals

1. **Granular Permissions**: Resource-level and action-level permissions for fine-grained access control
2. **Multi-Tenant Security**: Complete tenant isolation with role-permission assignments scoped per organization
3. **Flexible Role Model**: Predefined system roles with support for custom organizational roles
4. **Hierarchical Access**: Role hierarchy with inheritance (Owner → Admin → Manager → Worker)
5. **Production-Ready Security**: Spring Security integration with `@PreAuthorize` method-level security

---

## 2. Role Hierarchy Design

### 2.1 Platform Level Roles

| Role | Scope | Description |
|------|-------|-------------|
| **SUPER_ADMIN** | Platform | Product owner with system-wide access across all tenants |

### 2.2 Organization Level Roles

| Role | Scope | Description |
|------|-------|-------------|
| **OWNER** | Organization | Full access to everything within the organization (highest org-level role) |
| **ORG_ADMIN** | Organization | User management, role management, organization settings |
| **PROJECT_MANAGER** | Organization | Project management, worker assignments, project reports |
| **HR_MANAGER** | Organization | Employee management, leave approvals, HR reports |
| **ACCOUNTANT** | Organization | Billing, invoicing, payroll, financial reports |
| **SITE_SUPERVISOR** | Organization/Department | Field operations, daily logs, site attendance |
| **WORKER** | Self | Self-service access (view own data, request leave) |
| **CLIENT_USER** | External | Limited access for external clients (view project status) |

### 2.3 Role Hierarchy Tree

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

### 2.4 Role Level Definitions

| Level | Role | Inherited By | Description |
|-------|------|--------------|-------------|
| 0 | SUPER_ADMIN | All | Platform-wide access |
| 1 | OWNER | - | Organization owner with full org access |
| 2 | ORG_ADMIN | OWNER | Administrative functions |
| 3 | MANAGER | ORG_ADMIN | Team/Department management |
| 4 | SUPERVISOR | MANAGER | Field supervision |
| 5 | WORKER | - | Basic self-service access |
| 5 | CLIENT_USER | - | External limited access |

---

## 3. Permission Model Design

### 3.1 Permission Structure

Each permission follows the naming convention: `{resource}:{action}[:{scope}]`

| Component | Description | Examples |
|-----------|-------------|----------|
| **Resource** | The domain object being protected | `user`, `employee`, `project`, `leave`, `invoice` |
| **Action** | The operation being performed | `create`, `read`, `update`, `delete`, `approve`, `export` |
| **Scope** | Optional data scope modifier | `self`, `department`, `all` |

### 3.2 Complete Permission Enumeration

#### Category: User Management

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `USER_CREATE` | user | create | Create new users |
| `USER_READ` | user | read | View user profiles |
| `USER_UPDATE` | user | update | Update user information |
| `USER_DELETE` | user | delete | Deactivate/delete users |
| `USER_ASSIGN_ROLE` | user | assign_role | Assign roles to users |
| `USER_VIEW_OWN` | user | read:self | View own profile |
| `USER_UPDATE_OWN` | user | update:self | Update own profile |

#### Category: Role Management

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `ROLE_CREATE` | role | create | Create custom roles |
| `ROLE_READ` | role | read | View available roles |
| `ROLE_UPDATE` | role | update | Modify role definitions |
| `ROLE_DELETE` | role | delete | Delete custom roles |
| `ROLE_ASSIGN_PERMISSION` | role | assign_permission | Assign permissions to roles |
| `ROLE_VIEW_ALL` | role | read:all | View all roles including system roles |

#### Category: Employee Management

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `EMPLOYEE_CREATE` | employee | create | Create employee records |
| `EMPLOYEE_READ` | employee | read | View employee profiles |
| `EMPLOYEE_UPDATE` | employee | update | Modify employee records |
| `EMPLOYEE_DELETE` | employee | delete | Terminate employees |
| `EMPLOYEE_VIEW_DEPARTMENT` | employee | read:department | View department employees |
| `EMPLOYEE_VIEW_SELF` | employee | read:self | View own employee record |
| `EMPLOYEE_ASSIGN_MANAGER` | employee | assign_manager | Assign reporting manager |

#### Category: Leave Management

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `LEAVE_CREATE` | leave | create | Submit leave requests |
| `LEAVE_READ` | leave | read | View leave requests |
| `LEAVE_UPDATE` | leave | update | Modify own leave requests |
| `LEAVE_DELETE` | leave | delete | Cancel own leave requests |
| `LEAVE_APPROVE` | leave | approve | Approve leave requests |
| `LEAVE_REJECT` | leave | reject | Reject leave requests |
| `LEAVE_VIEW_TEAM` | leave | read:team | View team leave calendar |
| `LEAVE_VIEW_ALL` | leave | read:all | View all leave requests |
| `LEAVE_CONFIGURE` | leave | configure | Configure leave types and policies |

#### Category: Attendance

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `ATTENDANCE_CREATE` | attendance | create | Record attendance (check-in/out) |
| `ATTENDANCE_READ` | attendance | read | View attendance records |
| `ATTENDANCE_VIEW_TEAM` | attendance | read:team | View team attendance |
| `ATTENDANCE_VIEW_ALL` | attendance | read:all | View all attendance |
| `ATTENDANCE_APPROVE_OVERTIME` | attendance | approve_overtime | Approve overtime claims |

#### Category: Inventory

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `INVENTORY_CREATE` | inventory | create | Add inventory items |
| `INVENTORY_READ` | inventory | read | View inventory list |
| `INVENTORY_UPDATE` | inventory | update | Modify inventory items |
| `INVENTORY_DELETE` | inventory | delete | Remove inventory items |
| `INVENTORY_CLAIM` | inventory | claim | Claim/request inventory |
| `INVENTORY_CLAIM_APPROVE` | inventory | approve_claim | Approve inventory claims |
| `INVENTORY_VIEW_PROJECT` | inventory | read:project | View project-specific inventory |
| `INVENTORY_VIEW_ALL` | inventory | read:all | View all inventory |

#### Category: Projects

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `PROJECT_CREATE` | project | create | Create new projects |
| `PROJECT_READ` | project | read | View project details |
| `PROJECT_UPDATE` | project | update | Modify project settings |
| `PROJECT_DELETE` | project | delete | Archive/delete projects |
| `PROJECT_ASSIGN_WORKER` | project | assign_worker | Assign workers to projects |
| `PROJECT_VIEW_OWN` | project | read:self | View assigned projects |
| `PROJECT_VIEW_ALL` | project | read:all | View all projects |

#### Category: Billing & Invoicing

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `INVOICE_CREATE` | invoice | create | Create invoices |
| `INVOICE_READ` | invoice | read | View invoices |
| `INVOICE_UPDATE` | invoice | update | Modify invoices |
| `INVOICE_DELETE` | invoice | delete | Cancel invoices |
| `INVOICE_SEND` | invoice | send | Send invoices to clients |
| `PAYMENT_CREATE` | payment | create | Record payments |
| `PAYMENT_READ` | payment | read | View payment records |
| `PAYMENT_APPROVE` | payment | approve | Approve large payments |
| `BILLING_VIEW_ALL` | billing | read:all | View all billing data |
| `PAYROLL_VIEW` | payroll | read | View payroll reports |
| `PAYROLL_PROCESS` | payroll | process | Process payroll |

#### Category: Reports & Analytics

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `REPORT_READ` | report | read | View standard reports |
| `REPORT_EXPORT` | report | export | Export report data |
| `REPORT_CREATE` | report | create | Create custom reports |
| `REPORT_VIEW_FINANCIAL` | report | read:financial | View financial reports |
| `REPORT_VIEW_HR` | report | read:hr | View HR reports |
| `REPORT_VIEW_PROJECT` | report | read:project | View project reports |

#### Category: Settings & Configuration

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `SETTINGS_READ` | settings | read | View organization settings |
| `SETTINGS_UPDATE` | settings | update | Modify settings |
| `SETTINGS_VIEW_ADVANCED` | settings | read:advanced | View advanced configuration |
| `SETTINGS_MANAGE_INTEGRATIONS` | settings | manage_integrations | Manage third-party integrations |

#### Category: Notifications

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `NOTIFICATION_READ` | notification | read | View notifications |
| `NOTIFICATION_MANAGE_PREFERENCES` | notification | manage_preferences | Manage notification preferences |
| `NOTIFICATION_SEND_BULK` | notification | send_bulk | Send bulk notifications |

---

## 4. Role-Permission Matrix

### 4.1 Predefined System Roles

| Permission | OWNER | ORG_ADMIN | HR_MANAGER | PROJECT_MANAGER | ACCOUNTANT | SITE_SUPERVISOR | WORKER | CLIENT_USER |
|------------|:-----:|:---------:|:----------:|:---------------:|:----------:|:---------------:|:------:|:-----------:|
| **User Management** |||||||||||
| USER_CREATE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| USER_READ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| USER_UPDATE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| USER_DELETE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| USER_ASSIGN_ROLE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| USER_VIEW_OWN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| USER_UPDATE_OWN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Role Management** |||||||||||
| ROLE_CREATE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ROLE_READ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ROLE_UPDATE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ROLE_DELETE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ROLE_ASSIGN_PERMISSION | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ROLE_VIEW_ALL | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Employee Management** |||||||||||
| EMPLOYEE_CREATE | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| EMPLOYEE_READ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| EMPLOYEE_UPDATE | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| EMPLOYEE_DELETE | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| EMPLOYEE_VIEW_DEPARTMENT | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| EMPLOYEE_VIEW_SELF | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Leave Management** |||||||||||
| LEAVE_CREATE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| LEAVE_READ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| LEAVE_UPDATE | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅* | ❌ |
| LEAVE_DELETE | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅* | ❌ |
| LEAVE_APPROVE | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| LEAVE_REJECT | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| LEAVE_VIEW_TEAM | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| LEAVE_VIEW_ALL | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| LEAVE_CONFIGURE | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Attendance** |||||||||||
| ATTENDANCE_CREATE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| ATTENDANCE_READ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| ATTENDANCE_VIEW_TEAM | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| ATTENDANCE_VIEW_ALL | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ATTENDANCE_APPROVE_OVERTIME | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Inventory** |||||||||||
| INVENTORY_CREATE | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| INVENTORY_READ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| INVENTORY_UPDATE | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| INVENTORY_DELETE | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| INVENTORY_CLAIM | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
| INVENTORY_CLAIM_APPROVE | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| INVENTORY_VIEW_PROJECT | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ | ✅ |
| INVENTORY_VIEW_ALL | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Projects** |||||||||||
| PROJECT_CREATE | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| PROJECT_READ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| PROJECT_UPDATE | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| PROJECT_DELETE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| PROJECT_ASSIGN_WORKER | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| PROJECT_VIEW_OWN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PROJECT_VIEW_ALL | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Billing** |||||||||||
| INVOICE_CREATE | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| INVOICE_READ | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| INVOICE_UPDATE | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| INVOICE_DELETE | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| INVOICE_SEND | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| PAYMENT_CREATE | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| PAYMENT_READ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| PAYMENT_APPROVE | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| BILLING_VIEW_ALL | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| PAYROLL_VIEW | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| PAYROLL_PROCESS | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Reports** |||||||||||
| REPORT_READ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| REPORT_EXPORT | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| REPORT_CREATE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| REPORT_VIEW_FINANCIAL | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| REPORT_VIEW_HR | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| REPORT_VIEW_PROJECT | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |
| **Settings** |||||||||||
| SETTINGS_READ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| SETTINGS_UPDATE | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| SETTINGS_VIEW_ADVANCED | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| SETTINGS_MANAGE_INTEGRATIONS | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

*Own leave requests only

### 4.2 Permission Grouping Summary

| Role | Primary Functions | Secondary Functions |
|------|------------------|---------------------|
| **OWNER** | Full system access | Everything |
| **ORG_ADMIN** | User/Role management, Settings | All operational functions |
| **HR_MANAGER** | Employee, Leave, Attendance | Reports (HR) |
| **PROJECT_MANAGER** | Projects, Workers, Inventory | Team leave, Reports |
| **ACCOUNTANT** | Billing, Invoicing, Payroll | Limited project view |
| **SITE_SUPERVISOR** | Daily operations, Attendance | Team management |
| **WORKER** | Self-service (check-in, leave) | View assigned projects |
| **CLIENT_USER** | View project status | Limited visibility |

---

## 5. Database Schema Extensions

### 5.1 New Tables Required

```sql
-- Permissions (System-wide - shared across all tenants)
CREATE TABLE IF NOT EXISTS permissions (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    resource VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL,
    scope VARCHAR(20) NULL,
    description VARCHAR(255) NULL,
    category VARCHAR(50) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_permission_resource (resource),
    INDEX idx_permission_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Roles (Tenant-scoped)
CREATE TABLE IF NOT EXISTS roles (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    level INT DEFAULT 5,
    parent_role_id CHAR(36) NULL,
    is_system_role BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_role_id) REFERENCES roles(id) ON DELETE SET NULL,
    UNIQUE KEY uk_role_tenant (tenant_id, name),
    INDEX idx_role_tenant (tenant_id),
    INDEX idx_role_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Role-Permission Assignment
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id CHAR(36) NOT NULL,
    permission_id CHAR(36) NOT NULL,
    granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- User-Role Assignment
CREATE TABLE IF NOT EXISTS user_roles (
    user_id CHAR(36) NOT NULL,
    role_id CHAR(36) NOT NULL,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    assigned_by CHAR(36) NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 5.2 Entity Relationships

```mermaid
erDiagram
    ORGANIZATION ||--o{ ROLES : has
    
    USER ||--o{ USER_ROLES : assigned_to
    ROLE ||--o{ ROLE_PERMISSION : grants
    PERMISSION ||--o{ ROLE_PERMISSION : assigned_to
    
    ROLE }o..|| ROLE : inherits_from
    
    USER_ROLES }o..|| USER : of
    USER_ROLES }o..|| ROLE : contains
```

---

## 6. Permission Check Implementation Strategy

### 6.1 Service Layer Permission Checks

```java
@Service
@RequiredArgsConstructor
public class PermissionService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRoleRepository userRoleRepository;

    /**
     * Check if user has a specific permission
     * 
     * @param userId User ID to check
     * @param permission Permission name (e.g., "USER_CREATE")
     * @return true if user has the permission
     */
    public boolean hasPermission(UUID userId, String permission) {
        Set<String> userPermissions = getUserPermissions(userId);
        return userPermissions.contains(permission);
    }

    /**
     * Get all permissions for a user (including inherited from roles)
     */
    public Set<String> getUserPermissions(UUID userId) {
        Set<String> permissions = new HashSet<>();
        
        List<UserRole> userRoles = userRoleRepository.findByUserId(userId);
        
        for (UserRole ur : userRoles) {
            Role role = ur.getRole();
            // Add direct permissions
            permissions.addAll(getRolePermissions(role.getId()));
            
            // Add inherited permissions from parent roles
            permissions.addAll(getInheritedPermissions(role));
        }
        
        return permissions;
    }

    /**
     * Get permissions inherited from parent roles
     */
    private Set<String> getInheritedPermissions(Role role) {
        Set<String> permissions = new HashSet<>();
        
        Role parent = role.getParentRole();
        while (parent != null) {
            permissions.addAll(getRolePermissions(parent.getId()));
            parent = parent.getParentRole();
        }
        
        return permissions;
    }
}
```

### 6.2 Method-Level Security with @PreAuthorize

#### Standard Permission Checks

```java
@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    @PreAuthorize("hasPermission('EMPLOYEE_READ')")
    public ResponseEntity<List<EmployeeResponse>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.findAll());
    }

    @PostMapping
    @PreAuthorize("hasPermission('EMPLOYEE_CREATE')")
    public ResponseEntity<EmployeeResponse> createEmployee(
            @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasPermission('EMPLOYEE_UPDATE')")
    public ResponseEntity<EmployeeResponse> updateEmployee(
            @PathVariable UUID id,
            @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('EMPLOYEE_DELETE')")
    public ResponseEntity<Void> deleteEmployee(@PathVariable UUID id) {
        employeeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/department/{deptId}")
    @PreAuthorize("hasPermission('EMPLOYEE_VIEW_DEPARTMENT')")
    public ResponseEntity<List<EmployeeResponse>> getDepartmentEmployees(
            @PathVariable String deptId) {
        return ResponseEntity.ok(employeeService.findByDepartment(deptId));
    }
}
```

#### Custom Permission Expressions

```java
@Component("permission")
public class PermissionEvaluator {

    public boolean hasPermission(String permission) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        
        UserDetails userDetails = (UserDetails) auth.getPrincipal();
        return userDetails.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("PERM_" + permission));
    }

    public boolean hasPermissionInRole(String permission) {
        // Check if user's any role has the permission
        return hasPermission(permission);
    }

    public boolean isOwnerOrAdmin(UUID resourceOwnerId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetails userDetails = (UserDetails) auth.getPrincipal();
        UUID currentUserId = userDetails.getUserId();
        
        return currentUserId.equals(resourceOwnerId) || 
               hasPermission("USER_ADMIN");
    }

    public boolean isInDepartment(String departmentId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetails userDetails = (UserDetails) auth.getPrincipal();
        return userDetails.getDepartment() != null && 
               userDetails.getDepartment().equals(departmentId);
    }
}
```

#### Complex Permission Expressions

```java
@RestController
@RequestMapping("/api/leave-requests")
public class LeaveRequestController {

    @PostMapping
    @PreAuthorize("hasPermission('LEAVE_CREATE')")
    public ResponseEntity<LeaveResponse> submitLeave(
            @Valid @RequestBody LeaveRequest request) {
        // ...
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasPermission('LEAVE_APPROVE')")
    public ResponseEntity<LeaveResponse> approveLeave(
            @PathVariable UUID id,
            @RequestBody ApprovalRequest request) {
        // ...
    }

    // Team lead can approve their team's leave
    @PostMapping("/{id}/approve")
    @PreAuthorize("hasPermission('LEAVE_APPROVE') or " +
                  "(hasPermission('LEAVE_APPROVE_TEAM') and isTeamLead(#id))")
    public ResponseEntity<LeaveResponse> approveTeamLeave(...) {
        // ...
    }

    // View own leave or team leave or all
    @GetMapping
    @PreAuthorize("hasPermission('LEAVE_VIEW_ALL') or " +
                  "hasPermission('LEAVE_VIEW_TEAM') or " +
                  "hasPermission('LEAVE_READ')")
    public ResponseEntity<List<LeaveResponse>> getLeaveRequests(...) {
        // ...
    }
}
```

---

## 7. API Design for RBAC Management

### 7.1 Role Management APIs

#### Create Role

```
POST /api/v1/roles
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Request:
{
    "name": "Site Supervisor",
    "description": "Manages daily site operations",
    "level": 4,
    "parentRoleId": "uuid-of-project-manager",
    "permissionIds": [
        "uuid-permission-1",
        "uuid-permission-2"
    ]
}

Response: 201 Created
{
    "id": "uuid",
    "name": "Site Supervisor",
    "description": "Manages daily site operations",
    "level": 4,
    "parentRoleId": "uuid-of-project-manager",
    "isSystemRole": false,
    "permissions": [...],
    "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Update Role

```
PUT /api/v1/roles/{roleId}
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Request:
{
    "name": "Senior Site Supervisor",
    "description": "Updated description",
    "permissionIds": ["uuid-1", "uuid-2", "uuid-3"]
}

Response: 200 OK
```

#### Get Role

```
GET /api/v1/roles/{roleId}
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
    "id": "uuid",
    "name": "Site Supervisor",
    "description": "Manages daily site operations",
    "level": 4,
    "parentRoleId": "uuid-of-project-manager",
    "isSystemRole": false,
    "permissions": [
        {"id": "uuid", "name": "ATTENDANCE_CREATE", "category": "ATTENDANCE"},
        {"id": "uuid", "name": "ATTENDANCE_VIEW_TEAM", "category": "ATTENDANCE"}
    ],
    "userCount": 5,
    "createdAt": "2024-01-01T00:00:00Z"
}
```

#### List Roles

```
GET /api/v1/roles?includeSystem=true&page=0&size=20
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
    "content": [...],
    "totalElements": 10,
    "page": 0,
    "size": 20
}
```

#### Delete Role

```
DELETE /api/v1/roles/{roleId}
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
// Only custom roles can be deleted
```

### 7.2 Permission Management APIs

#### List Permissions

```
GET /api/v1/permissions?category=EMPLOYEE&page=0&size=50
Authorization: Bearer {token}

Response: 200 OK
{
    "content": [
        {
            "id": "uuid",
            "name": "EMPLOYEE_CREATE",
            "resource": "employee",
            "action": "create",
            "description": "Create employee records",
            "category": "EMPLOYEE_MANAGEMENT"
        },
        ...
    ]
}
```

#### Get Permission Categories

```
GET /api/v1/permissions/categories
Authorization: Bearer {token}

Response: 200 OK
{
    "categories": [
        "USER_MANAGEMENT",
        "ROLE_MANAGEMENT", 
        "EMPLOYEE_MANAGEMENT",
        "LEAVE_MANAGEMENT",
        "ATTENDANCE",
        "INVENTORY",
        "PROJECTS",
        "BILLING",
        "REPORTS",
        "SETTINGS"
    ]
}
```

### 7.3 User-Role Assignment APIs

#### Assign Role to User

```
POST /api/v1/users/{userId}/roles
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Request:
{
    "roleId": "uuid-of-role"
}

Response: 201 Created
{
    "userId": "uuid",
    "roleId": "uuid",
    "roleName": "PROJECT_MANAGER",
    "assignedAt": "2024-01-01T00:00:00Z"
}
```

#### Remove Role from User

```
DELETE /api/v1/users/{userId}/roles/{roleId}
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
```

#### Get User Roles

```
GET /api/v1/users/{userId}/roles
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
    "roles": [
        {
            "id": "uuid",
            "name": "PROJECT_MANAGER",
            "description": "Project oversight and management",
            "isSystemRole": true
        }
    ]
}
```

#### Get User Permissions

```
GET /api/v1/users/{userId}/permissions
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
    "permissions": [
        "USER_CREATE",
        "USER_READ",
        "PROJECT_CREATE",
        "PROJECT_READ",
        ...
    ],
    "inheritedFrom": [
        {"role": "PROJECT_MANAGER", "permissions": [...]}
    ]
}
```

### 7.4 Permission Check API

#### Check User Permission

```
GET /api/v1/permissions/check?permission=EMPLOYEE_CREATE
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
    "hasPermission": true,
    "permission": "EMPLOYEE_CREATE"
}
```

#### Bulk Check Permissions

```
POST /api/v1/permissions/check/bulk
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}

Request:
{
    "permissions": ["EMPLOYEE_CREATE", "USER_READ", "REPORT_EXPORT"]
}

Response: 200 OK
{
    "results": {
        "EMPLOYEE_CREATE": true,
        "USER_READ": true,
        "REPORT_EXPORT": false
    }
}
```

---

## 8. Spring Security Integration

### 8.1 Security Configuration

```java
@Configuration
@EnableMethodSecurity(prePostEnabled = true)
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;
    private final PermissionEvaluator permissionEvaluator;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/health/**").permitAll()
                .requestMatchers("/api/v1/permissions/check**").authenticated()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            .userDetailsService(userDetailsService);
        
        return http.build();
    }

    @Bean
    public MethodSecurityExpressionHandler methodSecurityExpressionHandler() {
        DefaultMethodSecurityExpressionHandler handler = new DefaultMethodSecurityExpressionHandler();
        handler.setPermissionEvaluator(permissionEvaluator);
        return handler;
    }
}
```

### 8.2 Custom User Details with Permissions

```java
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final PermissionService permissionService;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        // Load roles and permissions
        List<UserRole> userRoles = userRoleRepository.findByUserId(user.getId());
        Set<GrantedAuthority> authorities = new HashSet<>();

        for (UserRole ur : userRoles) {
            Role role = ur.getRole();
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role.getName()));

            // Add all permissions from role
            Set<String> permissions = permissionService.getRolePermissions(role.getId());
            for (String perm : permissions) {
                authorities.add(new SimpleGrantedAuthority("PERM_" + perm));
            }
        }

        return new CustomUserDetails(user, authorities);
    }
}

public class CustomUserDetails extends org.springframework.security.core.userdetails.User {
    private final UUID userId;
    private final UUID tenantId;
    private final String department;

    public CustomUserDetails(User user, Collection<? extends GrantedAuthority> authorities) {
        super(user.getEmail(), user.getPassword(), authorities);
        this.userId = user.getId();
        this.tenantId = user.getTenantId();
        this.department = user.getDepartment();
    }

    public UUID getUserId() { return userId; }
    public UUID getTenantId() { return tenantId; }
    public String getDepartment() { return department; }
}
```

### 8.3 JWT Token Enhancement

```java
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    public String generateToken(User user, Set<String> permissions) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("tenantId", user.getTenantId());
        claims.put("role", user.getRole().name());
        claims.put("permissions", permissions); // Include permissions in token
        
        return Jwts.builder()
            .claims(claims)
            .subject(user.getEmail())
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION))
            .signWith(getSigningKey(), Jwts.SIG.HS256)
            .compact();
    }

    public Set<String> extractPermissions(String token) {
        Claims claims = parseToken(token);
        @SuppressWarnings("unchecked")
        List<String> permissions = claims.get("permissions", List.class);
        return new HashSet<>(permissions);
    }
}
```

### 8.4 Authorization Service

```java
@Service
@RequiredArgsConstructor
public class AuthorizationService {

    private final PermissionRepository permissionRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;

    /**
     * Check if current user can perform action on resource
     */
    public boolean canPerformAction(String resource, String action) {
        String permissionName = buildPermissionName(resource, action);
        return hasPermission(permissionName);
    }

    /**
     * Check if user owns the resource or has admin permission
     */
    public boolean canModifyResource(UUID resourceOwnerId, UUID currentUserId) {
        if (resourceOwnerId.equals(currentUserId)) {
            return true; // Owner can always modify own resources
        }
        return hasPermission("USER_ADMIN") || hasPermission("ORG_ADMIN");
    }

    /**
     * Check if user is in the same department
     */
    public boolean isInSameDepartment(UUID userDepartmentId, UUID currentUserDepartmentId) {
        return userDepartmentId != null && 
               userDepartmentId.equals(currentUserDepartmentId);
    }

    private String buildPermissionName(String resource, String action) {
        return resource.toUpperCase() + "_" + action.toUpperCase();
    }
}
```

---

## 9. Implementation Recommendations

### 9.1 Migration Strategy

| Phase | Task | Description |
|-------|------|-------------|
| 1 | Seed Permissions | Insert all system permissions into `permissions` table |
| 2 | Create System Roles | Create default roles per tenant with permissions |
| 3 | User Migration | Map existing users to new role structure |
| 4 | Enable Security | Activate `@PreAuthorize` on endpoints |
| 5 | Custom Roles | Enable custom role creation for organizations |

### 9.2 Caching Strategy

```java
@Service
@RequiredArgsConstructor
public class PermissionCacheService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String PERM_CACHE_KEY = "user:permissions:";
    private static final Duration CACHE_TTL = Duration.ofMinutes(30);

    public Set<String> getCachedPermissions(UUID userId) {
        String key = PERM_CACHE_KEY + userId;
        return redisTemplate.opsForValue().get(key);
    }

    public void cachePermissions(UUID userId, Set<String> permissions) {
        String key = PERM_CACHE_KEY + userId;
        redisTemplate.opsForValue().set(key, permissions, CACHE_TTL);
    }

    public void invalidateCache(UUID userId) {
        String key = PERM_CACHE_KEY + userId;
        redisTemplate.delete(key);
    }

    public void invalidateCacheOnRoleChange(UUID userId) {
        invalidateCache(userId);
        // Also invalidate manager caches if hierarchy changes
    }
}
```

### 9.3 Audit Logging

```java
@Aspect
@Component
@RequiredArgsConstructor
public class PermissionAuditAspect {

    private final AuditService auditService;

    @AfterReturning("@annotation(PreAuthorize) && execution(* *(..))")
    public void auditPermissionCheck(JoinPoint joinPoint) {
        // Log permission denials for security monitoring
    }

    @AfterReturning("@annotation(auditRoleChange)")
    public void auditRoleChange(JoinPoint joinPoint, AuditRoleChange auditRoleChange) {
        // Log role assignments/deletions
    }
}
```

---

## 10. Summary

### Key Design Decisions

| Decision | Justification |
|----------|---------------|
| **Permissions as system-wide** | Consistent permission definitions across tenants |
| **Roles per tenant** | Organizations can customize role names and permissions |
| **Permission inheritance** | Reduces duplicate permission assignments |
| **JWT with permissions** | Reduces DB queries, faster authentication |
| **Redis caching** | Performance for frequent permission checks |
| **Method-level security** | Declarative, clear authorization rules |

### Security Benefits

1. **Defense in Depth**: Multiple layers (authentication, authorization, tenant isolation)
2. **Principle of Least Privilege**: Granular permissions per role
3. **Audit Trail**: All permission changes logged
4. **Scalable**: Cached permissions reduce database load

### API Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/v1/roles` | POST | Create custom role |
| `/api/v1/roles/{id}` | PUT | Update role |
| `/api/v1/roles/{id}` | DELETE | Delete custom role |
| `/api/v1/roles` | GET | List roles |
| `/api/v1/permissions` | GET | List permissions |
| `/api/v1/users/{id}/roles` | POST | Assign role to user |
| `/api/v1/users/{id}/roles/{roleId}` | DELETE | Remove role from user |
| `/api/v1/users/{id}/permissions` | GET | Get user's effective permissions |
| `/api/v1/permissions/check` | GET | Check single permission |
| `/api/v1/permissions/check/bulk` | POST | Check multiple permissions |

---

## Appendix A: Permission Quick Reference

### USER_MANAGEMENT
- USER_CREATE, USER_READ, USER_UPDATE, USER_DELETE, USER_ASSIGN_ROLE, USER_VIEW_OWN, USER_UPDATE_OWN

### ROLE_MANAGEMENT  
- ROLE_CREATE, ROLE_READ, ROLE_UPDATE, ROLE_DELETE, ROLE_ASSIGN_PERMISSION, ROLE_VIEW_ALL

### EMPLOYEE_MANAGEMENT
- EMPLOYEE_CREATE, EMPLOYEE_READ, EMPLOYEE_UPDATE, EMPLOYEE_DELETE, EMPLOYEE_VIEW_DEPARTMENT, EMPLOYEE_VIEW_SELF, EMPLOYEE_ASSIGN_MANAGER

### LEAVE_MANAGEMENT
- LEAVE_CREATE, LEAVE_READ, LEAVE_UPDATE, LEAVE_DELETE, LEAVE_APPROVE, LEAVE_REJECT, LEAVE_VIEW_TEAM, LEAVE_VIEW_ALL, LEAVE_CONFIGURE

### ATTENDANCE
- ATTENDANCE_CREATE, ATTENDANCE_READ, ATTENDANCE_VIEW_TEAM, ATTENDANCE_VIEW_ALL, ATTENDANCE_APPROVE_OVERTIME

### INVENTORY
- INVENTORY_CREATE, INVENTORY_READ, INVENTORY_UPDATE, INVENTORY_DELETE, INVENTORY_CLAIM, INVENTORY_CLAIM_APPROVE, INVENTORY_VIEW_PROJECT, INVENTORY_VIEW_ALL

### PROJECTS
- PROJECT_CREATE, PROJECT_READ, PROJECT_UPDATE, PROJECT_DELETE, PROJECT_ASSIGN_WORKER, PROJECT_VIEW_OWN, PROJECT_VIEW_ALL

### BILLING
- INVOICE_CREATE, INVOICE_READ, INVOICE_UPDATE, INVOICE_DELETE, INVOICE_SEND, PAYMENT_CREATE, PAYMENT_READ, PAYMENT_APPROVE, BILLING_VIEW_ALL, PAYROLL_VIEW, PAYROLL_PROCESS

### REPORTS
- REPORT_READ, REPORT_EXPORT, REPORT_CREATE, REPORT_VIEW_FINANCIAL, REPORT_VIEW_HR, REPORT_VIEW_PROJECT

### SETTINGS
- SETTINGS_READ, SETTINGS_UPDATE, SETTINGS_VIEW_ADVANCED, SETTINGS_MANAGE_INTEGRATIONS
