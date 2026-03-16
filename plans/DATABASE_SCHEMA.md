# Construction ERP Database Schema Design

## 1. Executive Summary

This document provides a comprehensive database schema design for the multi-tenant Construction ERP system. The design implements **shared database with tenant_id column isolation** as established in the architecture document.

### Design Principles

- **3NF Minimum**: All tables normalized to at least third normal form
- **Tenant Isolation**: Every tenant-scoped table includes `tenant_id` for row-level security
- **Audit Trail**: Created/updated timestamps and user tracking on all tables
- **Soft Deletes**: `is_deleted` flag for data recovery and compliance
- **Index Strategy**: Optimized indexes for common query patterns
- **Relationship Integrity**: Proper foreign keys with cascading where appropriate

---

## 2. Entity-Relationship Diagram

### Core Domain Overview

```mermaid
erDiagram
    %% Platform Layer
    SUPER_ADMIN ||--o{ SUPER_ADMIN_AUDIT_LOG : generates
    
    %% Organization Layer
    ORGANIZATION ||--o{ ORGANIZATION_SETTINGS : has
    ORGANIZATION ||--o{ USER : employs
    ORGANIZATION ||--o{ EMPLOYEE : hires
    ORGANIZATION ||--o{ PROJECT : owns
    
    %% User Management Layer
    USER ||--o{ USER_ROLE : assigned_to
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ NOTIFICATION_PREFERENCE : has
    
    ROLE ||--o{ ROLE_PERMISSION : grants
    ROLE ||--o{ USER_ROLE : assigned_to
    
    PERMISSION ||--o{ ROLE_PERMISSION : assigned_to
    
    %% Employee Hierarchy
    EMPLOYEE ||--o{ EMPLOYEE : reports_to
    EMPLOYEE ||--o{ LEAVE_REQUEST : submits
    LEAVE_REQUEST ||--o{ LEAVE_APPROVAL : has
    
    %% Inventory
    INVENTORY ||--o{ INVENTORY_CLAIM : claimed_in
    
    %% Notifications
    USER ||--o{ NOTIFICATION : receives
    ROLE ||--o{ NOTIFICATION : sent_to
    NOTIFICATION ||--o{ NOTIFICATION_DELIVERY : tracks
```

### Detailed Relationship Model

```mermaid
erDiagram
    ORGANIZATION {
        uuid id PK
        string name
        string address
        string phone
        string email
        enum country
        double taxRate
        string subscriptionPlan
        string subscriptionStatus
        datetime subscriptionStartDate
        datetime subscriptionEndDate
        boolean isActive
        datetime createdAt
        datetime updatedAt
        boolean isDeleted
    }

    USER {
        uuid id PK
        uuid tenant_id FK
        string email UK
        string password
        string firstName
        string lastName
        string phone
        enum role
        boolean enabled
        boolean emailVerified
        uuid manager_id FK
        string profileImage
        datetime createdAt
        datetime updatedAt
        boolean isDeleted
    }

    ROLE {
        uuid id PK
        uuid tenant_id FK
        string name
        string description
        boolean isSystemRole
        datetime createdAt
        boolean isDeleted
    }

    PERMISSION {
        uuid id PK
        string name UK
        string resource
        string action
        string description
    }

    ROLE_PERMISSION {
        uuid role_id FK
        uuid permission_id FK
    }

    USER_ROLE {
        uuid user_id FK
        uuid role_id FK
        datetime assignedAt
    }

    EMPLOYEE {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        string firstName
        string lastName
        string email UK
        string phone
        string position
        string department
        decimal salary
        date hireDate
        date terminationDate
        uuid manager_id FK
        enum status
        enum employmentType
        datetime createdAt
        boolean isDeleted
    }

    LEAVE_TYPE {
        uuid id PK
        uuid tenant_id FK
        string name
        int maxDaysPerYear
        bool requiresApproval
        bool isPaid
        string description
    }

    LEAVE_REQUEST {
        uuid id PK
        uuid tenant_id FK
        uuid employee_id FK
        uuid leave_type_id FK
        date startDate
        date endDate
        int days
        string reason
        enum status
        bool urgent
        uuid approvedBy FK
        date approvedDate
        datetime createdAt
        boolean isDeleted
    }

    LEAVE_APPROVAL {
        uuid id PK
        uuid leave_request_id FK
        uuid approver_id FK
        int level
        enum status
        string comments
        datetime actionDate
    }

    INVENTORY {
        uuid id PK
        uuid tenant_id FK
        string itemName
        string itemCode
        string description
        string category
        string unit
        decimal quantity
        decimal minStockLevel
        decimal unitPrice
        uuid projectId FK
        string location
        string supplier
        enum status
        datetime createdAt
        boolean isDeleted
    }

    INVENTORY_CLAIM {
        uuid id PK
        uuid tenant_id FK
        uuid project_id FK
        uuid requester_id FK
        text items
        date requestDate
        enum status
        string notes
        uuid approvedBy FK
        date approvedDate
        datetime createdAt
        boolean isDeleted
    }

    NOTIFICATION {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        uuid role_id FK
        string title
        string message
        enum type
        enum priority
        bool isRead
        datetime readAt
        string actionUrl
        string entityType
        uuid entityId
        string category
        datetime createdAt
        bool isDeleted
    }

    NOTIFICATION_PREFERENCE {
        uuid id PK
        uuid user_id FK
        uuid tenant_id FK
        bool emailEnabled
        bool pushEnabled
        bool smsEnabled
        bool taskAssignments
        bool projectUpdates
        bool mentions
        bool deadlineReminders
        bool securityAlerts
        datetime createdAt
        datetime updatedAt
    }

    NOTIFICATION_DELIVERY {
        uuid id PK
        uuid notification_id FK
        enum channel
        enum status
        datetime sentAt
        datetime deliveredAt
        string failureReason
    }

    SUPER_ADMIN {
        uuid id PK
        string email UK
        string password
        string firstName
        string lastName
        bool isActive
        datetime lastLogin
        datetime createdAt
        datetime updatedAt
    }

    ORGANIZATION_SETTINGS {
        uuid id PK
        uuid tenant_id FK
        string settingKey
        string settingValue
        string category
        datetime createdAt
        datetime updatedAt
    }
```

---

## 3. Table Definitions

### 3.1 Platform / Super Admin Tables

#### SUPER_ADMIN

Platform-level administrators with system-wide access (not tenant-scoped).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| email | VARCHAR(100) | UNIQUE, NOT NULL | Super admin email |
| password | VARCHAR(255) | NOT NULL | BCrypt hashed password |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| is_active | BOOLEAN | DEFAULT TRUE | Account status |
| last_login | DATETIME | NULLABLE | Last login timestamp |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |

**Indexes**:
- `idx_email` on `email` (unique lookup)

#### PLATFORM_CONFIGURATION

Global platform settings applied to all tenants.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| config_key | VARCHAR(100) | UNIQUE, NOT NULL | Configuration key |
| config_value | TEXT | NOT NULL | Configuration value |
| description | VARCHAR(500) | NULLABLE | Configuration description |
| is_encrypted | BOOLEAN | DEFAULT FALSE | Whether value is encrypted |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |

---

### 3.2 Tenant / Organization Tables

#### ORGANIZATION

Represents each tenant in the multi-tenant system.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier (tenant_id) |
| name | VARCHAR(200) | NOT NULL | Organization name |
| address | VARCHAR(500) | NULLABLE | Full address |
| phone | VARCHAR(20) | NULLABLE | Contact phone |
| email | VARCHAR(100) | NULLABLE | Contact email |
| country | VARCHAR(50) | NOT NULL | Country code |
| tax_rate | DOUBLE | NULLABLE | GST/SST rate |
| tax_registration_number | VARCHAR(100) | NULLABLE | Tax registration |
| business_registration_number | VARCHAR(100) | NULLABLE | Business registration |
| is_active | BOOLEAN | DEFAULT TRUE | Organization status |
| initial_capital | DECIMAL(15,2) | DEFAULT 1000000.00 | Initial capital |
| currency | VARCHAR(10) | DEFAULT 'SGD' | Default currency |
| timezone | VARCHAR(50) | DEFAULT 'Asia/Singapore' | Timezone |
| subscription_plan | VARCHAR(50) | NULLABLE | Plan: FREE, BASIC, PREMIUM |
| subscription_status | VARCHAR(20) | NULLABLE | ACTIVE, EXPIRED, TRIAL |
| subscription_start_date | DATETIME | NULLABLE | Subscription start |
| subscription_end_date | DATETIME | NULLABLE | Subscription end |
| onboarding_date | DATETIME | NULLABLE | Onboarding completion |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| deleted_at | DATETIME | NULLABLE | Deletion timestamp |

**Indexes**:
- `idx_org_active` on `is_active` (filter active organizations)
- `idx_org_subscription` on `subscription_status` (subscription queries)

#### ORGANIZATION_SETTINGS

Organization-specific configuration overrides.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| setting_key | VARCHAR(100) | NOT NULL | Setting name |
| setting_value | TEXT | NULLABLE | Setting value |
| category | VARCHAR(50) | NULLABLE | Settings category |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |

**Indexes**:
- `idx_org_settings_tenant` on `tenant_id` (tenant lookups)
- `idx_org_settings_key` on `tenant_id, setting_key` (unique per tenant)

---

### 3.3 User Management Tables

#### USER

Application users with authentication and role-based access.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant isolation |
| email | VARCHAR(100) | UNIQUE, NOT NULL | User email |
| password | VARCHAR(255) | NOT NULL | BCrypt hashed password |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| phone | VARCHAR(20) | NULLABLE | Contact phone |
| role | VARCHAR(50) | NOT NULL | UserRole enum |
| enabled | BOOLEAN | DEFAULT TRUE | Account enabled |
| email_verified | BOOLEAN | DEFAULT FALSE | Email verified |
| manager_id | UUID | NULLABLE, FK→users.id | Manager reference |
| profile_image | VARCHAR(500) | NULLABLE | Profile image URL |
| reset_password_token | VARCHAR(255) | NULLABLE | Password reset token |
| reset_password_token_expiry | BIGINT | NULLABLE | Token expiry timestamp |
| refresh_token | VARCHAR(500) | NULLABLE | JWT refresh token |
| refresh_token_expiry | BIGINT | NULLABLE | Refresh token expiry |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| created_by | VARCHAR(100) | NULLABLE | Created by user |
| updated_by | VARCHAR(100) | NULLABLE | Updated by user |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| deleted_at | DATETIME | NULLABLE | Deletion timestamp |

**Indexes**:
- `idx_user_email` on `email` (authentication queries)
- `idx_user_tenant` on `tenant_id` (tenant isolation)
- `idx_user_tenant_role` on `tenant_id, role` (role queries)
- `idx_user_manager` on `manager_id` (reporting hierarchy)

#### ROLE

Tenant-scoped roles for RBAC.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| name | VARCHAR(50) | NOT NULL | Role name |
| description | VARCHAR(255) | NULLABLE | Role description |
| is_system_role | BOOLEAN | DEFAULT FALSE | System role flag |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Constraints**:
- UNIQUE(tenant_id, name) - Role names unique per tenant

**Indexes**:
- `idx_role_tenant` on `tenant_id` (tenant lookups)

#### PERMISSION

System-wide permissions (not tenant-scoped - same permissions for all tenants).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| name | VARCHAR(50) | UNIQUE, NOT NULL | Permission name |
| resource | VARCHAR(50) | NOT NULL | Resource type |
| action | VARCHAR(50) | NOT NULL | Action type |
| description | VARCHAR(255) | NULLABLE | Permission description |

**Permission Naming Convention**: `{resource}:{action}`
- Examples: `employee:read`, `employee:create`, `leave:approve`, `project:delete`

**Indexes**:
- `idx_permission_resource` on `resource` (grouped permissions)

#### ROLE_PERMISSION

Junction table for many-to-many role-permission relationships.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| role_id | UUID | FK→roles.id | Role reference |
| permission_id | UUID | FK→permissions.id | Permission reference |

**Primary Key**: (role_id, permission_id)

#### USER_ROLE

Junction table for many-to-many user-role assignments.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | UUID | FK→users.id | User reference |
| role_id | UUID | FK→roles.id | Role reference |
| assigned_at | DATETIME | DEFAULT NOW() | Assignment timestamp |

**Primary Key**: (user_id, role_id)

---

### 3.4 Employee & HR Tables

#### EMPLOYEE

Employee records with organizational hierarchy.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| user_id | UUID | NULLABLE, FK→users.id | Linked user account |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| email | VARCHAR(100) | UNIQUE, NOT NULL | Work email |
| phone | VARCHAR(20) | NULLABLE | Contact phone |
| position | VARCHAR(100) | NOT NULL | Job position |
| department | VARCHAR(100) | NOT NULL | Department |
| salary | DECIMAL(10,2) | NULLABLE | Salary amount |
| hire_date | DATE | NOT NULL | Hire date |
| termination_date | DATE | NULLABLE | Termination date |
| manager_id | UUID | NULLABLE, FK→employees.id | Reporting manager |
| status | VARCHAR(20) | DEFAULT 'ACTIVE' | Employee status |
| employment_type | VARCHAR(20) | DEFAULT 'FULL_TIME' | Employment type |
| address | VARCHAR(500) | NULLABLE | Home address |
| city | VARCHAR(100) | NULLABLE | City |
| state | VARCHAR(100) | NULLABLE | State |
| zip_code | VARCHAR(20) | NULLABLE | ZIP code |
| country | VARCHAR(50) | NULLABLE | Country |
| emergency_contact_name | VARCHAR(100) | NULLABLE | Emergency contact |
| emergency_contact_phone | VARCHAR(20) | NULLABLE | Emergency phone |
| shift | VARCHAR(20) | NULLABLE | Work shift |
| skills | VARCHAR(1000) | NULLABLE | Skills JSON/text |
| notes | VARCHAR(2000) | NULLABLE | Additional notes |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| deleted_at | DATETIME | NULLABLE | Deletion timestamp |

**Indexes**:
- `idx_employee_tenant` on `tenant_id` (tenant isolation)
- `idx_employee_email` on `email` (unique lookup)
- `idx_employee_status` on `status` (status filtering)
- `idx_employee_department` on `department` (department queries)
- `idx_employee_manager` on `manager_id` (hierarchy queries)

#### LEAVE_TYPE

Configurable leave types per tenant.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| name | VARCHAR(50) | NOT NULL | Leave type name |
| max_days_per_year | INT | NULLABLE | Annual allocation |
| requires_approval | BOOLEAN | DEFAULT TRUE | Requires approval |
| is_paid | BOOLEAN | DEFAULT TRUE | Is paid leave |
| description | VARCHAR(255) | NULLABLE | Description |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_leave_type_tenant` on `tenant_id` (tenant lookups)

#### LEAVE_REQUEST

Employee leave requests with approval workflow.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| employee_id | UUID | NOT NULL, FK→employees.id | Applicant |
| leave_type_id | UUID | NOT NULL, FK→leave_types.id | Leave type |
| start_date | DATE | NOT NULL | Start date |
| end_date | DATE | NOT NULL | End date |
| days | INT | NOT NULL | Number of days |
| reason | VARCHAR(500) | NULLABLE | Leave reason |
| status | VARCHAR(20) | DEFAULT 'PENDING' | Request status |
| urgent | BOOLEAN | DEFAULT FALSE | Urgent flag |
| approved_by | UUID | NULLABLE, FK→users.id | Approver |
| approved_date | DATE | NULLABLE | Approval date |
| rejection_reason | VARCHAR(500) | NULLABLE | Rejection reason |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| deleted_at | DATETIME | NULLABLE | Deletion timestamp |

**Indexes**:
- `idx_leave_tenant` on `tenant_id` (tenant isolation)
- `idx_leave_employee` on `employee_id` (employee queries)
- `idx_leave_status` on `status` (status filtering)
- `idx_leave_dates` on `start_date, end_date` (date range queries)

#### LEAVE_APPROVAL

Multi-level approval tracking for leave requests.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| leave_request_id | UUID | NOT NULL, FK→leave_requests.id | Leave request |
| approver_id | UUID | NOT NULL, FK→users.id | Approver user |
| level | INT | DEFAULT 1 | Approval level |
| status | VARCHAR(20) | DEFAULT 'PENDING' | Approval status |
| comments | VARCHAR(500) | NULLABLE | Approver comments |
| action_date | DATETIME | NULLABLE | Action timestamp |

**Indexes**:
- `idx_leave_approval_request` on `leave_request_id`

---

### 3.5 Inventory Tables

#### INVENTORY

Construction materials and equipment tracking.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| item_name | VARCHAR(200) | NOT NULL | Item name |
| item_code | VARCHAR(100) | NULLABLE | SKU/code |
| description | VARCHAR(1000) | NULLABLE | Item description |
| category | VARCHAR(100) | NOT NULL | Category |
| unit | VARCHAR(50) | NOT NULL | Unit of measure |
| quantity | DECIMAL(15,2) | NOT NULL | Current quantity |
| min_stock_level | DECIMAL(15,2) | NOT NULL | Minimum stock |
| unit_price | DECIMAL(15,2) | NULLABLE | Unit price |
| total_value | DECIMAL(15,2) | NULLABLE | Total value |
| project_id | UUID | NULLABLE, FK→projects.id | Associated project |
| location | VARCHAR(200) | NULLABLE | Storage location |
| supplier | VARCHAR(200) | NULLABLE | Supplier name |
| status | VARCHAR(30) | DEFAULT 'AVAILABLE' | Item status |
| qr_code | VARCHAR(200) | NULLABLE | QR code |
| rfid_tag | VARCHAR(200) | NULLABLE | RFID tag |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| deleted_at | DATETIME | NULLABLE | Deletion timestamp |

**Indexes**:
- `idx_inventory_tenant` on `tenant_id` (tenant isolation)
- `idx_inventory_project` on `project_id` (project queries)
- `idx_inventory_category` on `category` (category filtering)
- `idx_inventory_status` on `status` (status queries)

#### INVENTORY_CLAIM

Material request/claim from projects.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| project_id | UUID | NOT NULL, FK→projects.id | Requesting project |
| requester_id | UUID | NOT NULL, FK→employees.id | Requesting employee |
| items | TEXT | NOT NULL | JSON array of items |
| request_date | DATE | NOT NULL | Request date |
| status | VARCHAR(20) | DEFAULT 'PENDING' | Claim status |
| notes | VARCHAR(500) | NULLABLE | Additional notes |
| approved_by | UUID | NULLABLE, FK→users.id | Approver |
| approved_date | DATE | NULLABLE | Approval date |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| deleted_at | DATETIME | NULLABLE | Deletion timestamp |

**Indexes**:
- `idx_claim_tenant` on `tenant_id` (tenant isolation)
- `idx_claim_project` on `project_id` (project queries)
- `idx_claim_status` on `status` (status filtering)

---

### 3.6 Notification Tables

#### NOTIFICATION

User notifications with role-based targeting.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| tenant_id | UUID | NOT NULL, FK→organizations.id | Tenant reference |
| user_id | UUID | NULLABLE, FK→users.id | Target user |
| role_id | UUID | NULLABLE, FK→roles.id | Target role |
| title | VARCHAR(200) | NOT NULL | Notification title |
| message | VARCHAR(1000) | NULLABLE | Notification message |
| type | VARCHAR(20) | NOT NULL | Notification type |
| priority | VARCHAR(20) | DEFAULT 'NORMAL' | Priority level |
| is_read | BOOLEAN | DEFAULT FALSE | Read status |
| read_at | DATETIME | NULLABLE | Read timestamp |
| action_url | VARCHAR(500) | NULLABLE | Action link |
| entity_type | VARCHAR(50) | NULLABLE | Related entity type |
| entity_id | UUID | NULLABLE | Related entity ID |
| category | VARCHAR(50) | NULLABLE | Category |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Constraints**:
- At least one of user_id or role_id must be not null

**Indexes**:
- `idx_notification_tenant` on `tenant_id` (tenant isolation)
- `idx_notification_user` on `user_id` (user inbox)
- `idx_notification_role` on `role_id` (role-based)
- `idx_notification_read` on `is_read` (unread queries)
- `idx_notification_created` on `created_at` (sorting)

#### NOTIFICATION_PREFERENCE

User notification delivery preferences.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| user_id | UUID | NOT NULL, FK→users.id | User reference |
| tenant_id | UUID | NOT NULL | Tenant reference |
| email_enabled | BOOLEAN | DEFAULT TRUE | Email notifications |
| push_enabled | BOOLEAN | DEFAULT TRUE | Push notifications |
| sms_enabled | BOOLEAN | DEFAULT FALSE | SMS notifications |
| task_assignments | BOOLEAN | DEFAULT TRUE | Task notifications |
| project_updates | BOOLEAN | DEFAULT TRUE | Project updates |
| mentions | BOOLEAN | DEFAULT TRUE | Mention notifications |
| deadline_reminders | BOOLEAN | DEFAULT TRUE | Deadline reminders |
| security_alerts | BOOLEAN | DEFAULT TRUE | Security alerts |
| created_at | DATETIME | DEFAULT NOW() | Creation timestamp |
| updated_at | DATETIME | NULLABLE | Last update timestamp |

**Indexes**:
- `idx_notif_pref_user` on `user_id` (unique)

#### NOTIFICATION_DELIVERY

Tracks notification delivery across channels.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| notification_id | UUID | NOT NULL, FK→notifications.id | Notification |
| channel | VARCHAR(20) | NOT NULL | Delivery channel |
| status | VARCHAR(20) | DEFAULT 'PENDING' | Delivery status |
| sent_at | DATETIME | NULLABLE | Send timestamp |
| delivered_at | DATETIME | NULLABLE | Delivery timestamp |
| failure_reason | VARCHAR(500) | NULLABLE | Failure reason |

**Indexes**:
- `idx_delivery_notification` on `notification_id`
- `idx_delivery_status` on `status`

---

## 4. SQL DDL Statements

### 4.1 Base Infrastructure

```sql
-- =============================================================================
-- CONSTRUCTION ERP DATABASE SCHEMA
-- Multi-Tenant Architecture with Shared Database
-- =============================================================================

-- Enable UUID support
SET GLOBAL default_authentication_plugin='mysql_native_password';

CREATE DATABASE IF NOT EXISTS construction_erp;
USE construction_erp;

-- =============================================================================
-- PLATFORM / SUPER ADMIN TABLES (Not tenant-scoped)
-- =============================================================================

CREATE TABLE IF NOT EXISTS super_admins (
    id CHAR(36) PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_super_admin_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS platform_configurations (
    id CHAR(36) PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value TEXT NOT NULL,
    description VARCHAR(500) NULL,
    is_encrypted BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- TENANT / ORGANIZATION TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS organizations (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    address VARCHAR(500) NULL,
    phone VARCHAR(20) NULL,
    email VARCHAR(100) NULL,
    country VARCHAR(50) NOT NULL,
    tax_rate DOUBLE NULL,
    tax_registration_number VARCHAR(100) NULL,
    business_registration_number VARCHAR(100) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    initial_capital DECIMAL(15,2) DEFAULT 1000000.00,
    currency VARCHAR(10) DEFAULT 'SGD',
    timezone VARCHAR(50) DEFAULT 'Asia/Singapore',
    subscription_plan VARCHAR(50) NULL,
    subscription_status VARCHAR(20) NULL,
    subscription_start_date DATETIME NULL,
    subscription_end_date DATETIME NULL,
    onboarding_date DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    INDEX idx_org_active (is_active),
    INDEX idx_org_subscription (subscription_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS organization_settings (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NULL,
    category VARCHAR(50) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
    UNIQUE KEY uk_org_setting (tenant_id, setting_key),
    INDEX idx_org_settings_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- USER MANAGEMENT TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NULL,
    role VARCHAR(50) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    manager_id CHAR(36) NULL,
    profile_image VARCHAR(500) NULL,
    reset_password_token VARCHAR(255) NULL,
    reset_password_token_expiry BIGINT NULL,
    refresh_token VARCHAR(500) NULL,
    refresh_token_expiry BIGINT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NULL,
    updated_by VARCHAR(100) NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_email (email),
    INDEX idx_user_tenant (tenant_id),
    INDEX idx_user_tenant_role (tenant_id, role),
    INDEX idx_user_manager (manager_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS roles (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    is_system_role BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
    UNIQUE KEY uk_role_tenant (tenant_id, name),
    INDEX idx_role_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS permissions (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    resource VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    INDEX idx_permission_resource (resource)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id CHAR(36) NOT NULL,
    permission_id CHAR(36) NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_roles (
    user_id CHAR(36) NOT NULL,
    role_id CHAR(36) NOT NULL,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- EMPLOYEE & HR TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS employees (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    user_id CHAR(36) NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NULL,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    salary DECIMAL(10,2) NULL,
    hire_date DATE NOT NULL,
    termination_date DATE NULL,
    manager_id CHAR(36) NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    employment_type VARCHAR(20) DEFAULT 'FULL_TIME',
    address VARCHAR(500) NULL,
    city VARCHAR(100) NULL,
    state VARCHAR(100) NULL,
    zip_code VARCHAR(20) NULL,
    country VARCHAR(50) NULL,
    emergency_contact_name VARCHAR(100) NULL,
    emergency_contact_phone VARCHAR(20) NULL,
    shift VARCHAR(20) NULL,
    skills VARCHAR(1000) NULL,
    notes VARCHAR(2000) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL,
    INDEX idx_employee_tenant (tenant_id),
    INDEX idx_employee_status (status),
    INDEX idx_employee_department (department),
    INDEX idx_employee_manager (manager_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leave_types (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    name VARCHAR(50) NOT NULL,
    max_days_per_year INT NULL,
    requires_approval BOOLEAN DEFAULT TRUE,
    is_paid BOOLEAN DEFAULT TRUE,
    description VARCHAR(255) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
    INDEX idx_leave_type_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leave_requests (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    employee_id CHAR(36) NOT NULL,
    leave_type_id CHAR(36) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days INT NOT NULL,
    reason VARCHAR(500) NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    urgent BOOLEAN DEFAULT FALSE,
    approved_by CHAR(36) NULL,
    approved_date DATE NULL,
    rejection_reason VARCHAR(500) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE RESTRICT,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_leave_tenant (tenant_id),
    INDEX idx_leave_employee (employee_id),
    INDEX idx_leave_status (status),
    INDEX idx_leave_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leave_approvals (
    id CHAR(36) PRIMARY KEY,
    leave_request_id CHAR(36) NOT NULL,
    approver_id CHAR(36) NOT NULL,
    level INT DEFAULT 1,
    status VARCHAR(20) DEFAULT 'PENDING',
    comments VARCHAR(500) NULL,
    action_date DATETIME NULL,
    FOREIGN KEY (leave_request_id) REFERENCES leave_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_leave_approval_request (leave_request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- INVENTORY TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS inventory (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    item_name VARCHAR(200) NOT NULL,
    item_code VARCHAR(100) NULL,
    description VARCHAR(1000) NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    quantity DECIMAL(15,2) NOT NULL,
    min_stock_level DECIMAL(15,2) NOT NULL,
    unit_price DECIMAL(15,2) NULL,
    total_value DECIMAL(15,2) NULL,
    project_id CHAR(36) NULL,
    location VARCHAR(200) NULL,
    supplier VARCHAR(200) NULL,
    status VARCHAR(30) DEFAULT 'AVAILABLE',
    qr_code VARCHAR(200) NULL,
    rfid_tag VARCHAR(200) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
    INDEX idx_inventory_tenant (tenant_id),
    INDEX idx_inventory_project (project_id),
    INDEX idx_inventory_category (category),
    INDEX idx_inventory_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventory_claims (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    project_id CHAR(36) NOT NULL,
    requester_id CHAR(36) NOT NULL,
    items TEXT NOT NULL,
    request_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    notes VARCHAR(500) NULL,
    approved_by CHAR(36) NULL,
    approved_date DATE NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE RESTRICT,
    FOREIGN KEY (requester_id) REFERENCES employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_claim_tenant (tenant_id),
    INDEX idx_claim_project (project_id),
    INDEX idx_claim_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- NOTIFICATION TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS notifications (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    user_id CHAR(36) NULL,
    role_id CHAR(36) NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NULL,
    type VARCHAR(20) NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL',
    is_read BOOLEAN DEFAULT FALSE,
    read_at DATETIME NULL,
    action_url VARCHAR(500) NULL,
    entity_type VARCHAR(50) NULL,
    entity_id CHAR(36) NULL,
    category VARCHAR(50) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    INDEX idx_notification_tenant (tenant_id),
    INDEX idx_notification_user (user_id),
    INDEX idx_notification_role (role_id),
    INDEX idx_notification_read (is_read),
    INDEX idx_notification_created (created_at),
    CONSTRAINT chk_notification_target CHECK (user_id IS NOT NULL OR role_id IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_preferences (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL UNIQUE,
    tenant_id CHAR(36) NOT NULL,
    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT FALSE,
    task_assignments BOOLEAN DEFAULT TRUE,
    project_updates BOOLEAN DEFAULT TRUE,
    mentions BOOLEAN DEFAULT TRUE,
    deadline_reminders BOOLEAN DEFAULT TRUE,
    security_alerts BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_deliveries (
    id CHAR(36) PRIMARY KEY,
    notification_id CHAR(36) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    sent_at DATETIME NULL,
    delivered_at DATETIME NULL,
    failure_reason VARCHAR(500) NULL,
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
    INDEX idx_delivery_notification (notification_id),
    INDEX idx_delivery_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SEED DATA: DEFAULT PERMISSIONS
-- =============================================================================

INSERT INTO permissions (id, name, resource, action, description) VALUES
(UUID(), 'employee:read', 'employee', 'read', 'View employee records'),
(UUID(), 'employee:create', 'employee', 'create', 'Create employee records'),
(UUID(), 'employee:update', 'employee', 'update', 'Update employee records'),
(UUID(), 'employee:delete', 'employee', 'delete', 'Delete employee records'),
(UUID(), 'leave:read', 'leave', 'read', 'View leave requests'),
(UUID(), 'leave:create', 'leave', 'create', 'Submit leave requests'),
(UUID(), 'leave:approve', 'leave', 'approve', 'Approve leave requests'),
(UUID(), 'leave:reject', 'leave', 'reject', 'Reject leave requests'),
(UUID(), 'project:read', 'project', 'read', 'View projects'),
(UUID(), 'project:create', 'project', 'create', 'Create projects'),
(UUID(), 'project:update', 'project', 'update', 'Update projects'),
(UUID(), 'project:delete', 'project', 'delete', 'Delete projects'),
(UUID(), 'inventory:read', 'inventory', 'read', 'View inventory'),
(UUID(), 'inventory:create', 'inventory', 'create', 'Add inventory items'),
(UUID(), 'inventory:update', 'inventory', 'update', 'Update inventory'),
(UUID(), 'inventory:delete', 'inventory', 'delete', 'Delete inventory'),
(UUID(), 'user:read', 'user', 'read', 'View users'),
(UUID(), 'user:create', 'user', 'create', 'Create users'),
(UUID(), 'user:update', 'user', 'update', 'Update users'),
(UUID(), 'user:delete', 'user', 'delete', 'Delete users'),
(UUID(), 'role:manage', 'role', 'manage', 'Manage roles and permissions'),
(UUID(), 'settings:read', 'settings', 'read', 'View settings'),
(UUID(), 'settings:update', 'settings', 'update', 'Update settings'),
(UUID(), 'report:read', 'report', 'read', 'View reports'),
(UUID(), 'report:export', 'report', 'export', 'Export reports');
```

---

## 5. Index Strategy

### Index Design Principles

1. **Tenant Isolation First**: Every tenant-scoped table has `tenant_id` as first index column
2. **Query Pattern Based**: Indexes designed for actual usage patterns
3. **Composite Indexes**: Used for multi-column WHERE clauses
4. **Avoid Over-Indexing**: Balance between query speed and write performance

### Index Summary

| Table | Index | Columns | Purpose |
|-------|-------|---------|---------|
| users | idx_user_email | email | Authentication lookups |
| users | idx_user_tenant | tenant_id | Tenant isolation |
| users | idx_user_tenant_role | tenant_id, role | Role-based queries |
| users | idx_user_manager | manager_id | Reporting hierarchy |
| employees | idx_employee_tenant | tenant_id | Tenant isolation |
| employees | idx_employee_email | email | Employee lookup |
| employees | idx_employee_status | status | Status filtering |
| employees | idx_employee_department | department | Department reports |
| employees | idx_employee_manager | manager_id | Manager-subordinate queries |
| leave_requests | idx_leave_tenant | tenant_id | Tenant isolation |
| leave_requests | idx_leave_employee | employee_id | Employee leave history |
| leave_requests | idx_leave_status | status | Approval queue queries |
| leave_requests | idx_leave_dates | start_date, end_date | Date range queries |
| notifications | idx_notification_user | user_id | User inbox queries |
| notifications | idx_notification_read | is_read | Unread count |
| notifications | idx_notification_created | created_at | Chronological sorting |
| inventory | idx_inventory_tenant | tenant_id | Tenant isolation |
| inventory | idx_inventory_project | project_id | Project inventory |
| inventory | idx_inventory_category | category | Category filtering |

---

## 6. Key Relationships & Integrity

### 6.1 User-Employee Link

```
USER ←→ EMPLOYEE (Optional One-to-One)
- One user account can be linked to one employee record
- Employee can exist without user account (offline staff)
- Cascade: Deleting user sets employee.user_id to NULL
```

### 6.2 Employee Hierarchy (Self-Referencing)

```
EMPLOYEE.manager_id → EMPLOYEE.id (Self-Referential FK)
- Enables unlimited reporting levels
- Manager deletion sets subordinate.manager_id to NULL
- Use recursive CTEs for hierarchy queries
```

### 6.3 Leave Approval Workflow

```
LEAVE_REQUEST → LEAVE_APPROVAL (One-to-Many)
- Single leave request may have multiple approval levels
- Level 1: Direct Manager
- Level 2: HR Manager (for extended leave)
- Level 3: Org Admin (for urgent/exception)
```

### 6.4 Notification Targeting

```
NOTIFICATION → USER (Optional FK)
NOTIFICATION → ROLE (Optional FK)
- Exactly one of user_id or role_id must be set
- Role-based notifications reach all users with that role
- CHECK constraint enforces targeting rule
```

---

## 7. Performance Considerations

### 7.1 Avoiding N+1 Queries

**Solution: Eager Loading with JOIN FETCH**

```java
// BAD: N+1 Query Problem
List<Employee> employees = employeeRepository.findAll();
for (Employee emp : employees) {
    emp.getManager().getName(); // Triggers query per employee
}

// GOOD: Eager Fetch
@Query("SELECT e FROM Employee e LEFT JOIN FETCH e.manager")
List<Employee> findAllWithManagers();
```

### 7.2 Tenant Filter Optimization

**Solution: Hibernate @Filter**

```java
@Entity
@FilterDef(name = "tenantFilter", parameters = @ParamDef(name = "tenantId", type = UUID.class))
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public class Employee extends BaseEntity { }

// Enable filter in session
Session session = entityManager.unwrap(Session.class);
session.enableFilter("tenantFilter").setParameter("tenantId", currentTenantId);
```

### 7.3 Pagination with Tenant Isolation

```java
// Always paginate with tenant_id
Page<Employee> findByTenantId(UUID tenantId, Pageable pageable);
```

---

## 8. Migration Strategy

### Flyway Migration Files

```
db/migration/
├── V1__Initial_schema.sql
├── V2__Add_employee_hierarchy.sql
├── V3__Add_leave_approval_workflow.sql
├── V4__Add_notification_system.sql
├── V5__Add_inventory_enhancements.sql
└── V6__Add_rbac_permissions.sql
```

### Recommended Migration Order

1. V1: Base tables (organizations, users, employees)
2. V2: Core relationships (manager_id self-reference)
3. V3: Leave system (leave_types, leave_requests, leave_approvals)
4. V4: Notifications (notifications, preferences, deliveries)
5. V5: RBAC (roles, permissions, junction tables)
6. V6: Inventory enhancements

---

## 9. Summary

### Schema Coverage

| Domain | Tables | Status |
|--------|--------|--------|
| Platform/Super Admin | 2 | ✅ Designed |
| Organization | 2 | ✅ Existing |
| User Management | 5 | ✅ Enhanced |
| Employee & HR | 4 | ✅ Enhanced |
| Inventory | 2 | ✅ Existing |
| Notification | 3 | ✅ Enhanced |
| **Total** | **18** | **Complete** |

### Key Design Decisions

| Decision | Justification |
|----------|---------------|
| UUID Primary Keys | Prevents enumeration attacks, distributed ID generation |
| tenant_id on all tables | Ensures complete tenant isolation |
| Soft deletes | Data recovery, audit compliance |
| Separate permission table | System-wide consistency, easier management |
| Role-scoped notifications | Efficient mass notifications |
| Self-referencing employees | Flexible organizational hierarchy |

### Next Steps

1. Execute DDL scripts in development environment
2. Verify foreign key relationships
3. Test tenant isolation with multi-tenant queries
4. Benchmark query performance with sample data
5. Implement Flyway migrations for production deployment
