# Construction ERP API Design Specification

## Multi-Tenant SaaS Platform - Comprehensive REST API Documentation

---

## Table of Contents

1. [API Conventions](#1-api-conventions)
2. [Super Admin APIs](#2-super-admin-apis)
3. [Authentication APIs](#3-authentication-apis)
4. [User Management APIs](#4-user-management-apis)
5. [Role & Permission APIs](#5-role--permission-apis)
6. [Employee Management APIs](#6-employee-management-apis)
7. [Leave Management APIs](#7-leave-management-apis)
8. [Notification APIs](#8-notification-apis)
9. [Inventory APIs](#9-inventory-apis)
10. [Common Response Formats](#10-common-response-formats)

---

## 1. API Conventions

### 1.1 Base URL Structure

```
Production:  https://api.constructionerp.com/v1
Staging:     https://api-staging.constructionerp.com/v1
Development: http://localhost:8080/api/v1
```

### 1.2 Multi-Tenant Header Requirements

All tenant-scoped endpoints require the `X-Tenant-ID` header:

| Header | Required | Format | Description |
|--------|----------|--------|-------------|
| `X-Tenant-ID` | Yes (for tenant endpoints) | UUID | Organization identifier |
| `Authorization` | Yes | Bearer Token | JWT access token |
| `Content-Type` | Yes | application/json | Request body format |
| `Accept` | No | application/json | Response format preference |

### 1.3 HTTP Methods

| Method | Usage | Response Codes |
|--------|-------|----------------|
| `GET` | Retrieve resources | 200, 404 |
| `POST` | Create resources | 201, 400, 422 |
| `PUT` | Full update | 200, 400, 404 |
| `PATCH` | Partial update | 200, 400, 404 |
| `DELETE` | Remove resources | 204, 404, 409 |

### 1.4 Pagination

List endpoints support pagination via query parameters:

```
GET /api/v1/users?page=0&size=20&sort=createdAt,desc
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | Integer | 0 | Zero-based page number |
| `size` | Integer | 20 | Items per page (max 100) |
| `sort` | String | - | Field,direction (e.g., `createdAt,desc`) |

### 1.5 Standard Response Envelope

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "pagination": {
    "page": 0,
    "size": 20,
    "totalElements": 150,
    "totalPages": 8
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### 1.6 Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### 1.7 HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 204 | No Content - Successful deletion |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource conflict (e.g., duplicate) |
| 422 | Unprocessable Entity - Business rule violation |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

### 1.8 API Versioning

- Current version: `v1`
- Version is in the URL path: `/api/v1/...`
- Deprecated APIs will be marked with `X-API-Deprecated` header

---

## 2. Super Admin APIs

Platform-level management for system administrators.

### 2.1 Tenant Onboarding

#### Onboard New Organization

```
POST /api/v1/super-admin/tenants
Authorization: Bearer {super_admin_token}
Content-Type: application/json

Request:
{
  "organizationName": "Acme Construction Pte Ltd",
  "adminEmail": "admin@acme.com",
  "adminFirstName": "John",
  "adminLastName": "Doe",
  "phone": "+65 1234 5678",
  "country": "SG",
  "subscriptionPlan": "ENTERPRISE",
  "subscriptionStartDate": "2024-01-01",
  "subscriptionEndDate": "2025-01-01",
  "currency": "SGD",
  "timezone": "Asia/Singapore",
  "industry": "CONSTRUCTION"
}

Response: 201 Created
{
  "success": true,
  "message": "Organization onboarded successfully",
  "data": {
    "organizationId": "550e8400-e29b-41d4-a716-446655440000",
    "organizationName": "Acme Construction Pte Ltd",
    "adminUserId": "660e8400-e29b-41d4-a716-446655440001",
    "subscriptionPlan": "ENTERPRISE",
    "subscriptionStatus": "ACTIVE",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Get All Organizations

```
GET /api/v1/super-admin/tenants
Authorization: Bearer {super_admin_token}
X-Tenant-ID: {not_required_for_super_admin}
Query Parameters:
  - page: 0
  - size: 20
  - status: ACTIVE | SUSPENDED | PENDING
  - search: {organization_name}

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "organizationName": "Acme Construction Pte Ltd",
      "subscriptionPlan": "ENTERPRISE",
      "subscriptionStatus": "ACTIVE",
      "totalUsers": 50,
      "totalProjects": 10,
      "onboardingDate": "2024-01-01T00:00:00Z",
      "subscriptionEndDate": "2025-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 0,
    "size": 20,
    "totalElements": 15,
    "totalPages": 1
  }
}
```

#### Get Organization Details

```
GET /api/v1/super-admin/tenants/{organizationId}
Authorization: Bearer {super_admin_token}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "organizationName": "Acme Construction Pte Ltd",
    "address": "123 Construction Ave, Singapore",
    "phone": "+65 1234 5678",
    "email": "contact@acme.com",
    "country": "SG",
    "currency": "SGD",
    "timezone": "Asia/Singapore",
    "subscriptionPlan": "ENTERPRISE",
    "subscriptionStatus": "ACTIVE",
    "subscriptionStartDate": "2024-01-01",
    "subscriptionEndDate": "2025-01-01",
    "onboardingDate": "2024-01-01",
    "totalUsers": 50,
    "totalProjects": 10,
    "storageUsedGB": 5.2,
    "apiCallsThisMonth": 15000,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### 2.2 Tenant Management

#### Update Organization Subscription

```
PATCH /api/v1/super-admin/tenants/{organizationId}/subscription
Authorization: Bearer {super_admin_token}
Content-Type: application/json

Request:
{
  "subscriptionPlan": "PROFESSIONAL",
  "subscriptionEndDate": "2025-06-01",
  "subscriptionStatus": "ACTIVE"
}

Response: 200 OK
```

#### Suspend/Reactivate Organization

```
POST /api/v1/super-admin/tenants/{organizationId}/status
Authorization: Bearer {super_admin_token}
Content-Type: application/json

Request:
{
  "status": "SUSPENDED",
  "reason": "Non-payment of subscription fees"
}

Response: 200 OK
```

#### Delete Organization (Soft Delete)

```
DELETE /api/v1/super-admin/tenants/{organizationId}
Authorization: Bearer {super_admin_token}

Response: 204 No Content
```

### 2.3 Platform Analytics

#### Get Platform Insights

```
GET /api/v1/super-admin/insights
Authorization: Bearer {super_admin_token}
Query Parameters:
  - startDate: 2024-01-01
  - endDate: 2024-01-31

Response: 200 OK
{
  "success": true,
  "data": {
    "totalOrganizations": 50,
    "activeOrganizations": 45,
    "totalUsers": 2500,
    "totalProjects": 500,
    "monthlyNewOrganizations": 5,
    "monthlyActiveUsers": 2000,
    "apiCallsTotal": 500000,
    "apiCallsThisMonth": 75000,
    "storageUsedGB": 250.5,
    "revenue": {
      "monthlyRecurringRevenue": 50000,
      "annualRecurringRevenue": 600000,
      "averageRevenuePerUser": 25
    }
  }
}
```

### 2.4 System Configuration

#### Get Platform Configuration

```
GET /api/v1/super-admin/config
Authorization: Bearer {super_admin_token}

Response: 200 OK
{
  "success": true,
  "data": {
    "platformName": "Construction ERP",
    "version": "1.0.0",
    "supportedCountries": ["SG", "MY"],
    "supportedCurrencies": ["SGD", "MYR"],
    "subscriptionPlans": [
      {
        "name": "STARTER",
        "maxUsers": 10,
        "maxProjects": 5,
        "monthlyPrice": 99
      },
      {
        "name": "PROFESSIONAL",
        "maxUsers": 50,
        "maxProjects": 25,
        "monthlyPrice": 299
      },
      {
        "name": "ENTERPRISE",
        "maxUsers": -1,
        "maxProjects": -1,
        "monthlyPrice": 799
      }
    ],
    "featureFlags": {
      "allowCustomRoles": true,
      "allowSSO": true,
      "allowAPIAccess": true,
      "enableAdvancedReporting": true
    }
  }
}
```

---

## 3. Authentication APIs

### 3.1 Login

```
POST /api/v1/auth/login
Content-Type: application/json

Request:
{
  "email": "john.doe@acme.com",
  "password": "SecurePassword123!"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "email": "john.doe@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+65 1234 5678",
      "role": "ORG_ADMIN",
      "organizationId": "550e8400-e29b-41d4-a716-446655440000",
      "organizationName": "Acme Construction Pte Ltd",
      "profileImageUrl": "https://cdn.example.com/profiles/660e8400.jpg",
      "enabled": true
    }
  }
}
```

### 3.2 Register (Super Admin Only - Organization Creation)

```
POST /api/v1/auth/register
Authorization: Bearer {super_admin_token}
Content-Type: application/json

Request:
{
  "email": "admin@newcompany.com",
  "password": "SecurePassword123!",
  "firstName": "Admin",
  "lastName": "User",
  "phone": "+65 9876 5432",
  "role": "ORG_ADMIN",
  "organizationName": "New Company Pte Ltd",
  "country": "SG"
}

Response: 201 Created
{
  "success": true,
  "message": "Organization and admin user created successfully",
  "data": {
    "organizationId": "770e8400-e29b-41d4-a716-446655440002",
    "organizationName": "New Company Pte Ltd",
    "userId": "880e8400-e29b-41d4-a716-446655440003",
    "email": "admin@newcompany.com",
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3.3 Refresh Token

```
POST /api/v1/auth/refresh
Content-Type: application/json

Request:
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response: 200 OK
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}
```

### 3.4 Logout

```
POST /api/v1/auth/logout
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response: 204 No Content
```

### 3.5 Password Management

#### Request Password Reset

```
POST /api/v1/auth/password/reset-request
Content-Type: application/json

Request:
{
  "email": "john.doe@acme.com"
}

Response: 200 OK
{
  "success": true,
  "message": "Password reset instructions sent to your email"
}
```

#### Reset Password

```
POST /api/v1/auth/password/reset
Content-Type: application/json

Request:
{
  "token": "abc123xyz789...",
  "newPassword": "NewSecurePassword456!"
}

Response: 200 OK
{
  "success": true,
  "message": "Password reset successfully"
}
```

#### Change Password (Authenticated)

```
POST /api/v1/auth/password/change
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword456!"
}

Response: 200 OK
{
  "success": true,
  "message": "Password changed successfully"
}
```

### 3.6 Current User Profile

#### Get Current User

```
GET /api/v1/auth/me
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "email": "john.doe@acme.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+65 1234 5678",
    "role": "ORG_ADMIN",
    "organizationId": "550e8400-e29b-41d4-a716-446655440000",
    "organizationName": "Acme Construction Pte Ltd",
    "profileImageUrl": "https://cdn.example.com/profiles/660e8400.jpg",
    "enabled": true,
    "emailVerified": true,
    "lastLoginAt": "2024-01-15T10:00:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### Update Current User Profile

```
PUT /api/v1/auth/me
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "firstName": "Johnathan",
  "lastName": "Doe",
  "phone": "+65 1234 5678"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "email": "john.doe@acme.com",
    "firstName": "Johnathan",
    "lastName": "Doe",
    "phone": "+65 1234 5678",
    "role": "ORG_ADMIN",
    "organizationId": "550e8400-e29b-41d4-a716-446655440000",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

---

## 4. User Management APIs

### 4.1 User CRUD Operations

#### Create User

```
POST /api/v1/users
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "email": "jane.smith@acme.com",
  "password": "TempPassword123!",
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "+65 2345 6789",
  "role": "PROJECT_MANAGER",
  "department": "Engineering",
  "position": "Senior Project Manager",
  "managerId": "660e8400-e29b-41d4-a716-446655440001"
}

Response: 201 Created
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": "990e8400-e29b-41d4-a716-446655440004",
    "email": "jane.smith@acme.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "phone": "+65 2345 6789",
    "role": "PROJECT_MANAGER",
    "department": "Engineering",
    "position": "Senior Project Manager",
    "managerId": "660e8400-e29b-41d4-a716-446655440001",
    "enabled": true,
    "emailVerified": false,
    "createdAt": "2024-01-15T10:00:00Z",
    "createdBy": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### Get All Users

```
GET /api/v1/users
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - sort: createdAt,desc
  - role: ORG_ADMIN | PROJECT_MANAGER | HR_MANAGER | WORKER
  - department: Engineering
  - enabled: true | false
  - search: john

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "email": "john.doe@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+65 1234 5678",
      "role": "ORG_ADMIN",
      "department": "Management",
      "position": "Administrator",
      "enabled": true,
      "emailVerified": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 0,
    "size": 20,
    "totalElements": 50,
    "totalPages": 3
  }
}
```

#### Get User by ID

```
GET /api/v1/users/{userId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "email": "john.doe@acme.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+65 1234 5678",
    "role": "ORG_ADMIN",
    "department": "Management",
    "position": "Administrator",
    "managerId": null,
    "managerName": null,
    "enabled": true,
    "emailVerified": true,
    "profileImageUrl": "https://cdn.example.com/profiles/660e8400.jpg",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Update User

```
PUT /api/v1/users/{userId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "firstName": "John",
  "lastName": "Doe Jr.",
  "phone": "+65 1234 5678",
  "department": "Finance",
  "position": "Finance Manager",
  "managerId": "770e8400-e29b-41d4-a716-446655440002"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "email": "john.doe@acme.com",
    "firstName": "John",
    "lastName": "Doe Jr.",
    "phone": "+65 1234 5678",
    "role": "ORG_ADMIN",
    "department": "Finance",
    "position": "Finance Manager",
    "managerId": "770e8400-e29b-41d4-a716-446655440002",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Delete User (Soft Delete)

```
DELETE /api/v1/users/{userId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
```

### 4.2 User Status Management

#### Update User Status

```
PATCH /api/v1/users/{userId}/status
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "enabled": false,
  "lockReason": "Policy violation"
}

Response: 200 OK
{
  "success": true,
  "message": "User status updated successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "enabled": false,
    "lockedAt": "2024-01-15T12:00:00Z",
    "lockReason": "Policy violation"
  }
}
```

#### Reset User Password (Admin)

```
POST /api/v1/users/{userId}/password/reset
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "message": "Password reset email sent to user"
}
```

### 4.3 User Roles

#### Assign Role to User

```
POST /api/v1/users/{userId}/roles
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "roleId": "aa0e8400-e29b-41d4-a716-446655440010"
}

Response: 201 Created
{
  "success": true,
  "message": "Role assigned successfully",
  "data": {
    "userId": "660e8400-e29b-41d4-a716-446655440001",
    "roleId": "aa0e8400-e29b-41d4-a716-446655440010",
    "roleName": "PROJECT_MANAGER",
    "assignedAt": "2024-01-15T10:00:00Z",
    "assignedBy": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### Remove Role from User

```
DELETE /api/v1/users/{userId}/roles/{roleId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
```

#### Get User Roles

```
GET /api/v1/users/{userId}/roles
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "roles": [
      {
        "id": "aa0e8400-e29b-41d4-a716-446655440010",
        "name": "PROJECT_MANAGER",
        "description": "Manages construction projects",
        "isSystemRole": true,
        "assignedAt": "2024-01-15T10:00:00Z"
      }
    ]
  }
}
```

#### Get User Permissions

```
GET /api/v1/users/{userId}/permissions
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "permissions": [
      "USER_CREATE",
      "USER_READ",
      "PROJECT_CREATE",
      "PROJECT_READ",
      "LEAVE_APPROVE"
    ],
    "inheritedFrom": [
      {
        "role": "PROJECT_MANAGER",
        "permissions": ["PROJECT_CREATE", "PROJECT_READ", "LEAVE_APPROVE"]
      }
    ]
  }
}
```

---

## 5. Role & Permission APIs

### 5.1 Role Management

#### Create Role

```
POST /api/v1/roles
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "name": "Site Supervisor",
  "description": "Manages daily site operations and workers",
  "level": 4,
  "parentRoleId": "bb0e8400-e29b-41d4-a716-446655440011",
  "permissionIds": [
    "cc0e8400-e29b-41d4-a716-446655440020",
    "dd0e8400-e29b-41d4-a716-446655440021"
  ]
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "ee0e8400-e29b-41d4-a716-446655440030",
    "name": "Site Supervisor",
    "description": "Manages daily site operations and workers",
    "level": 4,
    "parentRoleId": "bb0e8400-e29b-41d4-a716-446655440011",
    "isSystemRole": false,
    "permissions": [
      {
        "id": "cc0e8400-e29b-41d4-a716-446655440020",
        "name": "ATTENDANCE_CREATE",
        "category": "ATTENDANCE"
      },
      {
        "id": "dd0e8400-e29b-41d4-a716-446655440021",
        "name": "ATTENDANCE_VIEW_TEAM",
        "category": "ATTENDANCE"
      }
    ],
    "userCount": 5,
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Get All Roles

```
GET /api/v1/roles
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - includeSystem: true

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "bb0e8400-e29b-41d4-a716-446655440011",
      "name": "PROJECT_MANAGER",
      "description": "Manages construction projects",
      "level": 3,
      "isSystemRole": true,
      "userCount": 10,
      "permissionCount": 15,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 0,
    "size": 20,
    "totalElements": 8,
    "totalPages": 1
  }
}
```

#### Get Role by ID

```
GET /api/v1/roles/{roleId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "bb0e8400-e29b-41d4-a716-446655440011",
    "name": "PROJECT_MANAGER",
    "description": "Manages construction projects",
    "level": 3,
    "parentRoleId": "ff0e8400-e29b-41d4-a716-446655440099",
    "isSystemRole": true,
    "permissions": [
      {
        "id": "cc0e8400-e29b-41d4-a716-446655440020",
        "name": "PROJECT_CREATE",
        "resource": "project",
        "action": "create",
        "category": "PROJECTS"
      }
    ],
    "userCount": 10,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### Update Role

```
PUT /api/v1/roles/{roleId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "name": "Senior Site Supervisor",
  "description": "Manages multiple sites and supervisors",
  "permissionIds": [
    "cc0e8400-e29b-41d4-a716-446655440020",
    "dd0e8400-e29b-41d4-a716-446655440021",
    "ee0e8400-e29b-41d4-a716-446655440022"
  ]
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "ee0e8400-e29b-41d4-a716-446655440030",
    "name": "Senior Site Supervisor",
    "description": "Manages multiple sites and supervisors",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Delete Role

```
DELETE /api/v1/roles/{roleId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
// Only custom (non-system) roles can be deleted
```

### 5.2 Permission Management

#### Get All Permissions

```
GET /api/v1/permissions
Authorization: Bearer {access_token}
Query Parameters:
  - page: 0
  - size: 50
  - category: EMPLOYEE | LEAVE | PROJECT | USER_MANAGEMENT
  - resource: employee | leave | project
  - action: create | read | update | delete

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440020",
      "name": "EMPLOYEE_CREATE",
      "resource": "employee",
      "action": "create",
      "description": "Create employee records",
      "category": "EMPLOYEE_MANAGEMENT"
    }
  ],
  "pagination": {
    "page": 0,
    "size": 50,
    "totalElements": 60,
    "totalPages": 2
  }
}
```

#### Get Permission Categories

```
GET /api/v1/permissions/categories
Authorization: Bearer {access_token}

Response: 200 OK
{
  "success": true,
  "data": {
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
}
```

### 5.3 Permission Check

#### Check Single Permission

```
GET /api/v1/permissions/check?permission=EMPLOYEE_CREATE
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "hasPermission": true,
    "permission": "EMPLOYEE_CREATE"
  }
}
```

#### Bulk Check Permissions

```
POST /api/v1/permissions/check/bulk
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "permissions": [
    "EMPLOYEE_CREATE",
    "USER_READ",
    "REPORT_EXPORT"
  ]
}

Response: 200 OK
{
  "success": true,
  "data": {
    "results": {
      "EMPLOYEE_CREATE": true,
      "USER_READ": true,
      "REPORT_EXPORT": false
    }
  }
}
```

---

## 6. Employee Management APIs

### 6.1 Employee CRUD Operations

#### Create Employee

```
POST /api/v1/employees
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "userId": "660e8400-e29b-41d4-a716-446655440001",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@acme.com",
  "phone": "+65 1234 5678",
  "position": "Project Manager",
  "department": "Engineering",
  "hireDate": "2024-01-01",
  "employmentType": "FULL_TIME",
  "salary": 8000.00,
  "managerId": "770e8400-e29b-41d4-a716-446655440002"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440100",
    "userId": "660e8400-e29b-41d4-a716-446655440001",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@acme.com",
    "phone": "+65 1234 5678",
    "position": "Project Manager",
    "department": "Engineering",
    "hireDate": "2024-01-01",
    "employmentType": "FULL_TIME",
    "salary": 8000.00,
    "managerId": "770e8400-e29b-41d4-a716-446655440002",
    "managerName": "Jane Smith",
    "status": "ACTIVE",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Get All Employees

```
GET /api/v1/employees
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - sort: createdAt,desc
  - department: Engineering
  - status: ACTIVE | INACTIVE | TERMINATED
  - employmentType: FULL_TIME | PART_TIME | CONTRACTOR
  - search: john

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440100",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@acme.com",
      "phone": "+65 1234 5678",
      "position": "Project Manager",
      "department": "Engineering",
      "employmentType": "FULL_TIME",
      "managerName": "Jane Smith",
      "status": "ACTIVE",
      "hireDate": "2024-01-01"
    }
  ],
  "pagination": {
    "page": 0,
    "size": 20,
    "totalElements": 100,
    "totalPages": 5
  }
}
```

#### Get Employee by ID

```
GET /api/v1/employees/{employeeId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440100",
    "userId": "660e8400-e29b-41d4-a716-446655440001",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@acme.com",
    "phone": "+65 1234 5678",
    "position": "Project Manager",
    "department": "Engineering",
    "employmentType": "FULL_TIME",
    "salary": 8000.00,
    "hireDate": "2024-01-01",
    "terminationDate": null,
    "managerId": "770e8400-e29b-41d4-a716-446655440002",
    "managerName": "Jane Smith",
    "status": "ACTIVE",
    "profileImageUrl": "https://cdn.example.com/profiles/550e8400.jpg",
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Update Employee

```
PUT /api/v1/employees/{employeeId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+65 9876 5432",
  "position": "Senior Project Manager",
  "department": "Engineering",
  "salary": 10000.00,
  "managerId": "880e8400-e29b-41d4-a716-446655440003"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440100",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+65 9876 5432",
    "position": "Senior Project Manager",
    "department": "Engineering",
    "salary": 10000.00,
    "managerId": "880e8400-e29b-41d4-a716-446655440003",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Delete Employee (Terminate)

```
DELETE /api/v1/employees/{employeeId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "terminationDate": "2024-03-31",
  "terminationReason": "Resignation",
  "exitInterviewNotes": "Employee left for better opportunity"
}

Response: 204 No Content
```

### 6.2 Employee Search

#### Search Employees

```
POST /api/v1/employees/search
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "query": "john engineer",
  "filters": {
    "department": ["Engineering", "Finance"],
    "status": ["ACTIVE"],
    "employmentType": ["FULL_TIME"]
  },
  "page": 0,
  "size": 20
}

Response: 200 OK
{
  "success": true,
  "data": [...],
  "pagination": {...}
}
```

#### Get Employee Subordinates

```
GET /api/v1/employees/{employeeId}/subordinates
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "990e8400-e29b-41d4-a716-446655440101",
      "firstName": "Alice",
      "lastName": "Brown",
      "position": "Site Supervisor",
      "department": "Engineering",
      "status": "ACTIVE"
    }
  ]
}
```

---

## 7. Leave Management APIs

### 7.1 Leave Request Operations

#### Submit Leave Request

```
POST /api/v1/leave-requests
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "leaveTypeId": "cc0e8400-e29b-41d4-a716-446655440200",
  "startDate": "2024-03-15",
  "endDate": "2024-03-17",
  "reason": "Family vacation",
  "urgent": false
}

Response: 201 Created
{
  "success": true,
  "message": "Leave request submitted successfully",
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "employeeId": "550e8400-e29b-41d4-a716-446655440100",
    "leaveTypeId": "cc0e8400-e29b-41d4-a716-446655440200",
    "leaveType": "ANNUAL_LEAVE",
    "startDate": "2024-03-15",
    "endDate": "2024-03-17",
    "days": 3,
    "reason": "Family vacation",
    "status": "PENDING",
    "currentApprovalLevel": 1,
    "maxApprovalLevel": 2,
    "urgent": false,
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Get All Leave Requests

```
GET /api/v1/leave-requests
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - status: PENDING | APPROVED | REJECTED | CANCELLED
  - leaveType: ANNUAL_LEAVE | SICK_LEAVE | UNPAID_LEAVE
  - employeeId: {employee_id}
  - startDateFrom: 2024-01-01
  - startDateTo: 2024-12-31

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "dd0e8400-e29b-41d4-a716-446655440300",
      "employeeId": "550e8400-e29b-41d4-a716-446655440100",
      "employeeName": "John Doe",
      "leaveType": "ANNUAL_LEAVE",
      "startDate": "2024-03-15",
      "endDate": "2024-03-17",
      "days": status3,
      "": "PENDING",
      "currentApprovalLevel": 1,
      "urgent": false,
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {...}
}
```

#### Get Leave Request by ID

```
GET /api/v1/leave-requests/{leaveRequestId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "employeeId": "550e8400-e29b-41d4-a716-446655440100",
    "employeeName": "John Doe",
    "leaveTypeId": "cc0e8400-e29b-41d4-a716-446655440200",
    "leaveType": "ANNUAL_LEAVE",
    "startDate": "2024-03-15",
    "endDate": "2024-03-17",
    "days": 3,
    "reason": "Family vacation",
    "status": "PENDING",
    "currentApprovalLevel": 1,
    "maxApprovalLevel": 2,
    "urgent": false,
    "approvals": [
      {
        "level": 1,
        "approverId": "770e8400-e29b-41d4-a716-446655440002",
        "approverName": "Jane Smith",
        "status": "PENDING",
        "comments": null,
        "actionDate": null
      }
    ],
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Update Leave Request (Own Pending)

```
PUT /api/v1/leave-requests/{leaveRequestId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "startDate": "2024-03-20",
  "endDate": "2024-03-22",
  "reason": "Family vacation - extended"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "startDate": "2024-03-20",
    "endDate": "2024-03-22",
    "days": 3,
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Cancel Leave Request

```
POST /api/v1/leave-requests/{leaveRequestId}/cancel
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "reason": "Changed plans"
}

Response: 200 OK
{
  "success": true,
  "message": "Leave request cancelled",
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "status": "CANCELLED",
    "cancelledAt": "2024-01-15T12:00:00Z"
  }
}
```

### 7.2 Leave Approval Operations

#### Approve Leave Request

```
POST /api/v1/leave-requests/{leaveRequestId}/approve
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "comments": "Approved - project coverage arranged"
}

Response: 200 OK
{
  "success": true,
  "message": "Leave request approved at Level 1",
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "status": "PENDING",
    "currentApprovalLevel": 2,
    "maxApprovalLevel": 2,
    "approvals": [
      {
        "level": 1,
        "approverId": "770e8400-e29b-41d4-a716-446655440002",
        "approverName": "Jane Smith",
        "status": "APPROVED",
        "comments": "Approved - project coverage arranged",
        "actionDate": "2024-01-15T11:00:00Z"
      }
    ]
  }
}
```

#### Reject Leave Request

```
POST /api/v1/leave-requests/{leaveRequestId}/reject
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "reason": "Insufficient project coverage during this period"
}

Response: 200 OK
{
  "success": true,
  "message": "Leave request rejected",
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "status": "REJECTED",
    "rejectionReason": "Insufficient project coverage during this period",
    "rejectedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Flag Leave Request (Request More Info)

```
POST /api/v1/leave-requests/{leaveRequestId}/flag
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "reason": "Please provide medical certificate for sick leave exceeding 2 days"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "status": "FLAGGED",
    "flagReason": "Please provide medical certificate for sick leave exceeding 2 days"
  }
}
```

#### Respond to Flagged Request

```
POST /api/v1/leave-requests/{leaveRequestId}/respond
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "response": "Attached medical certificate.pdf"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "dd0e8400-e29b-41d4-a716-446655440300",
    "status": "PENDING",
    "applicantResponse": "Attached medical certificate.pdf"
  }
}
```

### 7.3 Leave Balance Operations

#### Get Own Leave Balances

```
GET /api/v1/leave-balances
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - year: 2024

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "leaveTypeId": "cc0e8400-e29b-41d4-a716-446655440200",
      "leaveType": "ANNUAL_LEAVE",
      "year": 2024,
      "allocated": 14,
      "used": 3,
      "pending": 3,
      "remaining": 8
    },
    {
      "leaveTypeId": "ee0e8400-e29b-41d4-a716-446655440201",
      "leaveType": "SICK_LEAVE",
      "year": 2024,
      "allocated": 14,
      "used": 2,
      "pending": 0,
      "remaining": 12
    }
  ]
}
```

#### Get Employee Leave Balances (HR/Admin)

```
GET /api/v1/leave-balances/employee/{employeeId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - year: 2024

Response: 200 OK
{
  "success": true,
  "data": [...],
  "employee": {
    "id": "550e8400-e29b-41d4-a716-446655440100",
    "name": "John Doe",
    "department": "Engineering"
  }
}
```

### 7.4 Leave Calendar

#### Get Team Leave Calendar

```
GET /api/v1/leave-calendar/team
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - managerId: {manager_employee_id}
  - startDate: 2024-03-01
  - endDate: 2024-03-31

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "employeeId": "550e8400-e29b-41d4-a716-446655440100",
      "employeeName": "John Doe",
      "startDate": "2024-03-15",
      "endDate": "2024-03-17",
      "days": 3,
      "leaveType": "ANNUAL_LEAVE",
      "status": "APPROVED"
    }
  ]
}
```

---

## 8. Notification APIs

### 8.1 Notification Operations

#### Get User Notifications

```
GET /api/v1/notifications
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - isRead: true | false
  - type: LEAVE_REQUEST | PROJECT_UPDATE | SYSTEM
  - priority: HIGH | NORMAL | LOW

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "ff0e8400-e29b-41d4-a716-446655440400",
      "title": "Leave Request Approved",
      "message": "Your leave request for March 15-17 has been approved",
      "type": "LEAVE_REQUEST",
      "priority": "NORMAL",
      "isRead": false,
      "readAt": null,
      "actionUrl": "/leave-requests/dd0e8400-e29b-41d4-a716-446655440300",
      "entityType": "LEAVE_REQUEST",
      "entityId": "dd0e8400-e29b-41d4-a716-446655440300",
      "category": "LEAVE",
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {...},
  "unreadCount": 5
}
```

#### Get Notification by ID

```
GET /api/v1/notifications/{notificationId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "ff0e8400-e29b-41d4-a716-446655440400",
    "title": "Leave Request Approved",
    "message": "Your leave request for March 15-17 has been approved",
    "type": "LEAVE_REQUEST",
    "priority": "NORMAL",
    "isRead": true,
    "readAt": "2024-01-15T11:00:00Z",
    "actionUrl": "/leave-requests/dd0e8400-e29b-41d4-a716-446655440300",
    "entityType": "LEAVE_REQUEST",
    "entityId": "dd0e8400-e29b-41d4-a716-446655440300",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

### 8.2 Notification Actions

#### Mark Notification as Read

```
PATCH /api/v1/notifications/{notificationId}/read
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "ff0e8400-e29b-41d4-a716-446655440400",
    "isRead": true,
    "readAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Mark All Notifications as Read

```
POST /api/v1/notifications/read-all
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "message": "All notifications marked as read"
}
```

#### Delete Notification

```
DELETE /api/v1/notifications/{notificationId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
```

### 8.3 Notification Preferences

#### Get Notification Preferences

```
GET /api/v1/notifications/preferences
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "email": {
      "leaveRequests": true,
      "projectUpdates": true,
      "systemAlerts": true,
      "weeklyDigest": false
    },
    "push": {
      "leaveRequests": true,
      "projectUpdates": false,
      "systemAlerts": true
    },
    "inApp": {
      "leaveRequests": true,
      "projectUpdates": true,
      "systemAlerts": true
    }
  }
}
```

#### Update Notification Preferences

```
PUT /api/v1/notifications/preferences
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "email": {
    "leaveRequests": true,
    "projectUpdates": false,
    "systemAlerts": true,
    "weeklyDigest": true
  },
  "push": {
    "leaveRequests": true,
    "projectUpdates": false,
    "systemAlerts": true
  },
  "inApp": {
    "leaveRequests": true,
    "projectUpdates": true,
    "systemAlerts": true
  }
}

Response: 200 OK
{
  "success": true,
  "message": "Notification preferences updated"
}
```

---

## 9. Inventory APIs

### 9.1 Inventory Item CRUD Operations

#### Create Inventory Item

```
POST /api/v1/inventory
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "name": "Safety Helmet - Yellow",
  "description": "OSHA approved construction safety helmet",
  "category": "SAFETY_EQUIPMENT",
  "sku": "SAFE-HELMET-YEL-001",
  "unit": "PCS",
  "quantity": 100,
  "minimumQuantity": 20,
  "unitPrice": 25.00,
  "location": "Warehouse A - Shelf 5",
  "supplierId": "110e8400-e29b-41d4-a716-446655440500",
  "projectId": null
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "220e8400-e29b-41d4-a716-446655440600",
    "name": "Safety Helmet - Yellow",
    "description": "OSHA approved construction safety helmet",
    "category": "SAFETY_EQUIPMENT",
    "sku": "SAFE-HELMET-YEL-001",
    "unit": "PCS",
    "quantity": 100,
    "minimumQuantity": 20,
    "unitPrice": 25.00,
    "totalValue": 2500.00,
    "location": "Warehouse A - Shelf 5",
    "supplierId": "110e8400-e29b-41d4-a716-446655440500",
    "projectId": null,
    "status": "IN_STOCK",
    "createdAt": "2024-01-15T10:00:00Z",
    "createdBy": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### Get All Inventory Items

```
GET /api/v1/inventory
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - category: SAFETY_EQUIPMENT | TOOLS | MATERIALS
  - status: IN_STOCK | LOW_STOCK | OUT_OF_STOCK
  - search: safety helmet

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "220e8400-e29b-41d4-a716-446655440600",
      "name": "Safety Helmet - Yellow",
      "category": "SAFETY_EQUIPMENT",
      "sku": "SAFE-HELMET-YEL-001",
      "unit": "PCS",
      "quantity": 100,
      "minimumQuantity": 20,
      "unitPrice": 25.00,
      "totalValue": 2500.00,
      "status": "IN_STOCK"
    }
  ],
  "pagination": {...}
}
```

#### Get Inventory Item by ID

```
GET /api/v1/inventory/{inventoryId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "220e8400-e29b-41d4-a716-446655440600",
    "name": "Safety Helmet - Yellow",
    "description": "OSHA approved construction safety helmet",
    "category": "SAFETY_EQUIPMENT",
    "sku": "SAFE-HELMET-YEL-001",
    "unit": "PCS",
    "quantity": 100,
    "minimumQuantity": 20,
    "unitPrice": 25.00,
    "totalValue": 2500.00,
    "location": "Warehouse A - Shelf 5",
    "supplierId": "110e8400-e29b-41d4-a716-446655440500",
    "supplierName": "Safety Equipment Pte Ltd",
    "projectId": null,
    "status": "IN_STOCK",
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Update Inventory Item

```
PUT /api/v1/inventory/{inventoryId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "name": "Safety Helmet - Yellow (Premium)",
  "quantity": 150,
  "minimumQuantity": 30,
  "unitPrice": 28.00,
  "location": "Warehouse A - Shelf 3"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "220e8400-e29b-41d4-a716-446655440600",
    "name": "Safety Helmet - Yellow (Premium)",
    "quantity": 150,
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Delete Inventory Item

```
DELETE /api/v1/inventory/{inventoryId}
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}

Response: 204 No Content
```

### 9.2 Inventory Claim Operations

#### Create Inventory Claim

```
POST /api/v1/inventory/claims
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "inventoryId": "220e8400-e29b-41d4-a716-446655440600",
  "quantity": 5,
  "projectId": "330e8400-e29b-41d4-a716-446655440700",
  "reason": "Site work - Tower A construction",
  "claimDate": "2024-01-20"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "440e8400-e29b-41d4-a716-446655440800",
    "inventoryId": "220e8400-e29b-41d4-a716-446655440600",
    "inventoryName": "Safety Helmet - Yellow",
    "employeeId": "550e8400-e29b-41d4-a716-446655440100",
    "employeeName": "John Doe",
    "quantity": 5,
    "projectId": "330e8400-e29b-41d4-a716-446655440700",
    "projectName": "Tower A Construction",
    "reason": "Site work - Tower A construction",
    "claimDate": "2024-01-20",
    "status": "PENDING",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Get All Claims

```
GET /api/v1/inventory/claims
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Query Parameters:
  - page: 0
  - size: 20
  - status: PENDING | APPROVED | REJECTED
  - inventoryId: {inventory_id}
  - employeeId: {employee_id}

Response: 200 OK
{
  "success": true,
  "data": [...],
  "pagination": {...}
}
```

#### Approve/Reject Claim

```
PATCH /api/v1/inventory/claims/{claimId}/status
Authorization: Bearer {access_token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
  "status": "APPROVED",
  "comments": "Approved for Tower A site work"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "440e8400-e29b-41d4-a716-446655440800",
    "status": "APPROVED",
    "approvedBy": "770e8400-e29b-41d4-a716-446655440002",
    "approvedAt": "2024-01-15T11:00:00Z",
    "comments": "Approved for Tower A site work"
  }
}
```

---

## 10. Common Response Formats

### 10.1 Success Responses

#### Single Resource
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    "id": "uuid",
    "name": "Example"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### List of Resources
```json
{
  "success": true,
  "message": "Retrieved successfully",
  "data": [...],
  "pagination": {
    "page": 0,
    "size": 20,
    "totalElements": 100,
    "totalPages": 5
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### No Content Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### 10.2 Error Responses

#### Validation Error (400)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Unauthorized (401)
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Forbidden (403)
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to perform this action"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Not Found (404)
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found",
    "details": [
      {
        "resource": "User",
        "id": "invalid-uuid"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Conflict (409)
```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "Resource already exists",
    "details": [
      {
        "field": "email",
        "message": "User with this email already exists"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Business Rule Violation (422)
```json
{
  "success": false,
  "error": {
    "code": "BUSINESS_RULE_VIOLATION",
    "message": "Insufficient leave balance",
    "details": [
      {
        "field": "days",
        "message": "Requested days (5) exceeds remaining balance (3)"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Rate Limited (429)
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "retryAfter": 60
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Internal Server Error (500)
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred",
    "referenceId": "req-abc123-xyz"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Appendix A: API Quick Reference

### Authentication Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/auth/login` | POST | No | User login |
| `/api/v1/auth/register` | POST | Yes (SUPER_ADMIN) | Register new organization |
| `/api/v1/auth/refresh` | POST | No | Refresh access token |
| `/api/v1/auth/logout` | POST | Yes | User logout |
| `/api/v1/auth/password/reset-request` | POST | No | Request password reset |
| `/api/v1/auth/password/reset` | POST | No | Reset password with token |
| `/api/v1/auth/password/change` | POST | Yes | Change password |
| `/api/v1/auth/me` | GET | Yes | Get current user |

### Super Admin Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/super-admin/tenants` | POST | Yes (SUPER_ADMIN) | Onboard organization |
| `/api/v1/super-admin/tenants` | GET | Yes (SUPER_ADMIN) | List organizations |
| `/api/v1/super-admin/tenants/{id}` | GET | Yes (SUPER_ADMIN) | Get organization |
| `/api/v1/super-admin/tenants/{id}` | PATCH | Yes (SUPER_ADMIN) | Update organization |
| `/api/v1/super-admin/tenants/{id}` | DELETE | Yes (SUPER_ADMIN) | Delete organization |
| `/api/v1/super-admin/insights` | GET | Yes (SUPER_ADMIN) | Platform insights |

### User Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/users` | POST | Yes | Create user |
| `/api/v1/users` | GET | Yes | List users |
| `/api/v1/users/{id}` | GET | Yes | Get user |
| `/api/v1/users/{id}` | PUT | Yes | Update user |
| `/api/v1/users/{id}` | DELETE | Yes | Delete user |
| `/api/v1/users/{id}/roles` | POST | Yes | Assign role |
| `/api/v1/users/{id}/roles/{roleId}` | DELETE | Yes | Remove role |
| `/api/v1/users/{id}/permissions` | GET | Yes | Get permissions |

### Role & Permission Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/roles` | POST | Yes | Create role |
| `/api/v1/roles` | GET | Yes | List roles |
| `/api/v1/roles/{id}` | GET | Yes | Get role |
| `/api/v1/roles/{id}` | PUT | Yes | Update role |
| `/api/v1/roles/{id}` | DELETE | Yes | Delete role |
| `/api/v1/permissions` | GET | Yes | List permissions |
| `/api/v1/permissions/check` | GET | Yes | Check permission |
| `/api/v1/permissions/check/bulk` | POST | Yes | Bulk check |

### Employee Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/employees` | POST | Yes | Create employee |
| `/api/v1/employees` | GET | Yes | List employees |
| `/api/v1/employees/{id}` | GET | Yes | Get employee |
| `/api/v1/employees/{id}` | PUT | Yes | Update employee |
| `/api/v1/employees/{id}` | DELETE | Yes | Terminate employee |

### Leave Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/leave-requests` | POST | Yes | Submit leave |
| `/api/v1/leave-requests` | GET | Yes | List leave requests |
| `/api/v1/leave-requests/{id}` | GET | Yes | Get leave request |
| `/api/v1/leave-requests/{id}` | PUT | Yes | Update leave |
| `/api/v1/leave-requests/{id}/cancel` | POST | Yes | Cancel leave |
| `/api/v1/leave-requests/{id}/approve` | POST | Yes | Approve leave |
| `/api/v1/leave-requests/{id}/reject` | POST | Yes | Reject leave |
| `/api/v1/leave-requests/{id}/flag` | POST | Yes | Flag leave |
| `/api/v1/leave-balances` | GET | Yes | Get leave balances |
| `/api/v1/leave-calendar/team` | GET | Yes | Team calendar |

### Notification Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/notifications` | GET | Yes | Get notifications |
| `/api/v1/notifications/{id}` | GET | Yes | Get notification |
| `/api/v1/notifications/{id}/read` | PATCH | Yes | Mark as read |
| `/api/v1/notifications/read-all` | POST | Yes | Mark all as read |
| `/api/v1/notifications/{id}` | DELETE | Yes | Delete notification |
| `/api/v1/notifications/preferences` | GET | Yes | Get preferences |
| `/api/v1/notifications/preferences` | PUT | Yes | Update preferences |

### Inventory Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/inventory` | POST | Yes | Create item |
| `/api/v1/inventory` | GET | Yes | List items |
| `/api/v1/inventory/{id}` | GET | Yes | Get item |
| `/api/v1/inventory/{id}` | PUT | Yes | Update item |
| `/api/v1/inventory/{id}` | DELETE | Yes | Delete item |
| `/api/v1/inventory/claims` | POST | Yes | Create claim |
| `/api/v1/inventory/claims` | GET | Yes | List claims |
| `/api/v1/inventory/claims/{id}/status` | PATCH | Yes | Update claim status |

---

*Document Version: 1.0*
*Last Updated: 2024-01-15*
*API Base URL: https://api.constructionerp.com/v1*
