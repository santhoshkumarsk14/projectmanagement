# Construction ERP System - Complete Architecture Documentation
## Comprehensive Architecture, Roles, Features & Implementation Guide

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture Overview](#2-system-architecture-overview)
3. [Technology Stack](#3-technology-stack)
4. [Role-Based Access Control (RBAC)](#4-role-based-access-control-rbac)
5. [Features by Role](#5-features-by-role)
6. [Backend Architecture](#6-backend-architecture)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Database Schema](#8-database-schema)
9. [API Endpoints](#9-api-endpoints)
10. [Security & Authorization](#10-security--authorization)
11. [Multi-Tenancy Implementation](#11-multi-tenancy-implementation)
12. [Infrastructure & Deployment](#12-infrastructure--deployment)

---

## 1. Executive Summary

### 1.1 Purpose

This document serves as the **single source of truth** for the Construction ERP system, providing a comprehensive view of the architecture, roles, features, and implementation details from the ground up.

### 1.2 System Overview

The **Construction ERP** is a multi-tenant SaaS platform designed for construction companies to manage:
- **Projects & Clients**
- **Workers & Employees**
- **Attendance & Payroll**
- **Inventory Management**
- **Billing & Invoicing**
- **Budget Tracking**
- **Reports & Analytics**

### 1.3 Target Users

| User Type | Description | Count |
|-----------|-------------|-------|
| **Super Admin** | Platform administrator managing all tenants | 1+ |
| **Organization Owner** | Business owner with full strategic control | 1 per org |
| **Organization Admin** | Day-to-day operations administrator | 1-5 per org |
| **Project Manager** | Delivery authority managing projects | Multiple |
| **Site Supervisor** | Field operations & attendance | Multiple |
| **HR Manager** | Workforce management | 1-3 per org |
| **Accountant** | Financial execution (billing/payroll) | 1-2 per org |
| **Worker** | Field staff | Multiple |
| **Client User** | External client with read-only access | Multiple |

### 1.4 Key Design Principles

1. **Multi-Tenancy First**: Complete tenant isolation with shared database + tenant_id column
2. **Capability-Based Authorization**: Fine-grained access control via capabilities
3. **Event-Driven Architecture**: Domain events for loose coupling
4. **Scalability**: Horizontal scaling via stateless services + caching
5. **Security**: JWT authentication, BCrypt passwords, HTTPS, SQL injection prevention
6. **Audit Trail**: Full audit logging for compliance

---

## 2. System Architecture Overview

### 2.1 High-Level Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        Web[React Web App]
        Mobile[Mobile App - Future]
        ThirdParty[3rd Party APIs]
    end

    subgraph Gateway["Gateway Layer"]
        NGINX[NGINX - Load Balancer]
        RateLimit[Rate Limiter]
        WAF[Web App Firewall]
    end

    subgraph Auth["Authentication"]
        JWT[JWT Token Service]
        BCrypt[Password Hashing]
    end

    subgraph Backend["Backend - Spring Boot"]
        Controllers[REST Controllers]
        Services[Business Services]
        Security[Spring Security]
    end

    subgraph Domain["Domain Layer"]
        Auth[Auth & Users]
        Projects[Projects]
        Workers[Workers]
        Billing[Billing]
        Attendance[Attendance]
        Inventory[Inventory]
    end

    subgraph Data["Data Layer"]
        JPA[JPA Repositories]
        Redis[Redis Cache]
    end

    subgraph Infrastructure["Infrastructure"]
        MySQL[(MySQL 8.0)]
        RedisServer[(Redis Cluster)]
        S3[(S3 Storage)]
        Kafka[Kafka - Future]
    end

    Clients --> NGINX
    NGINX --> RateLimit
    RateLimit --> WAF
    WAF --> JWT
    JWT --> Controllers
    Controllers --> Security
    Security --> Services
    Services --> Domain
    Domain --> JPA
    JPA --> MySQL
    Services --> Redis
    Redis --> RedisServer
```

### 2.2 Architectural Layers

| Layer | Purpose | Technologies | Current Status |
|-------|---------|--------------|----------------|
| **Presentation** | UI/UX | React, Material-UI, Vite | ✅ Implemented |
| **API Gateway** | Load balancing, routing | NGINX | ⚠️ Partial |
| **Authentication** | User identity & authorization | JWT, Spring Security | ✅ Implemented |
| **Application** | Business logic orchestration | Spring Boot Services | ✅ Implemented |
| **Domain** | Core business rules | JPA Entities | ✅ Implemented |
| **Data Access** | Persistence & caching | JPA, Redis | ✅ Implemented |
| **Infrastructure** | Database, storage, messaging | MySQL, S3, Kafka | ⚠️ Partial |

### 2.3 Deployment Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   PRODUCTION ENVIRONMENT                  │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  ┌────────────┐        ┌──────────────┐                 │
│  │   NGINX    │───────▶│   Frontend   │                 │
│  │ Port: 80   │        │   (React)    │                 │
│  └────────────┘        └──────────────┘                 │
│        │                                                  │
│        │                                                  │
│        ▼                                                  │
│  ┌────────────────────────────────────┐                 │
│  │      Spring Boot Backend           │                 │
│  │         Port: 8080                 │                 │
│  │  ┌──────────────────────────┐     │                 │
│  │  │  Auth & User Management  │     │                 │
│  │  ├──────────────────────────┤     │                 │
│  │  │  Projects & Clients      │     │                 │
│  │  ├──────────────────────────┤     │                 │
│  │  │  Workers & Attendance    │     │                 │
│  │  ├──────────────────────────┤     │                 │
│  │  │  Billing & Payroll       │     │                 │
│  │  ├──────────────────────────┤     │                 │
│  │  │  Inventory & Budget      │     │                 │
│  │  └──────────────────────────┘     │                 │
│  └────────────────────────────────────┘                 │
│        │                                                  │
│        ▼                                                  │
│  ┌────────────┐        ┌──────────────┐                 │
│  │   MySQL    │        │    Redis     │                 │
│  │ Port: 3306 │        │  Port: 6379  │                 │
│  └────────────┘        └──────────────┘                 │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

### 3.1 Backend Stack

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| **Framework** | Spring Boot | 3.2.2 | Application framework |
| **Language** | Java | 17 | Backend language |
| **Database** | MySQL | 8.0 | Primary data store |
| **Cache** | Redis | 7.x | Session & data caching |
| **Security** | Spring Security | 6.x | Authentication & authorization |
| **Auth** | JWT (jjwt) | 0.12.3 | Token-based authentication |
| **ORM** | JPA/Hibernate | 3.x | Object-relational mapping |
| **Messaging** | Kafka | 3.x | Event streaming (future) |
| **Build Tool** | Maven | 3.9 | Dependency management |
| **API Docs** | SpringDoc OpenAPI | 2.3.0 | API documentation |
| **Migration** | Flyway | 10.x | Database versioning |
| **Circuit Breaker** | Resilience4j | 2.1.0 | Fault tolerance |
| **Observability** | Micrometer + Prometheus | Latest | Metrics & monitoring |

### 3.2 Frontend Stack

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| **Framework** | React | 18.x | UI framework |
| **Build Tool** | Vite | 5.x | Fast build & HMR |
| **UI Library** | Material-UI (MUI) | 5.x | Component library |
| **State Management** | Context API | - | Global state |
| **HTTP Client** | Axios | Latest | API calls |
| **Routing** | React Router | 6.x | Client-side routing |
| **Forms** | React Hook Form | - | Form validation |
| **Charts** | Chart.js / Recharts | Latest | Data visualization |

### 3.3 DevOps & Infrastructure

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Containerization** | Docker | Application packaging |
| **Orchestration** | Docker Compose | Multi-container apps |
| **CI/CD** | GitHub Actions | Automated deployment |
| **Monitoring** | Prometheus + Grafana | System monitoring |
| **Logging** | ELK Stack (future) | Centralized logging |
| **File Storage** | Local / S3 (future) | File uploads |

---

## 4. Role-Based Access Control (RBAC)

### 4.1 Role Hierarchy

```mermaid
flowchart TD
    SuperAdmin[SUPER_ADMIN<br/>Platform Governance]
    
    SuperAdmin --> Tenant[ORGANIZATION]
    
    subgraph Organization
        Owner[ORGANIZATION_OWNER<br/>Strategic Authority]
        Admin[ORG_ADMIN<br/>Operations Admin]
        PM[PROJECT_MANAGER<br/>Delivery Authority]
        Supervisor[SITE_SUPERVISOR<br/>Field Operations]
        HR[HR_MANAGER<br/>Workforce Mgmt]
        Accountant[ACCOUNTANT<br/>Financial Execution]
        Worker[WORKER<br/>Field Staff]
        Client[CLIENT_USER<br/>External Access]
    end
    
    Owner --> Admin
    Admin --> PM
    Admin --> HR
    Admin --> Accountant
    PM --> Supervisor
    Supervisor --> Worker
```

### 4.2 Role Definitions

#### 4.2.1 SUPER_ADMIN (Platform Level)

**Scope**: Platform-wide across all tenants

**Responsibilities**:
- Manage all organizations (tenants)
- Create, suspend, activate tenants
- Assign subscription plans
- Monitor platform usage & analytics
- Configure platform-level settings
- System health monitoring

**Key Capabilities**:
- `TENANT_CREATE`
- `TENANT_SUSPEND`
- `TENANT_ACTIVATE`
- `TENANT_VIEW_ANALYTICS`
- `PLAN_ASSIGN`
- `PLATFORM_FEATURE_FLAG_CONFIGURE`

---

#### 4.2.2 ORGANIZATION_OWNER (Strategic Level)

**Scope**: Full access within their organization

**Responsibilities**:
- Strategic oversight of all projects
- Budget approval (high-value requests)
- Review financial reports & profitability
- Final decision-maker for organization
- View all organization data

**Key Capabilities**:
- `PROJECT_APPROVE`
- `PROJECT_VIEW_STRATEGIC`
- `BUDGET_REQUEST_APPROVE`
- `BUDGET_REQUEST_REJECT`
- `BUDGET_VIEW_SUMMARY`
- `INVOICE_VIEW_SUMMARY`
- `PAYROLL_VIEW_SUMMARY`
- `REPORT_EXPORT_STRATEGIC`

**Dashboard Metrics**:
- Total revenue & profit
- Active projects count
- Budget utilization
- Profitability analysis
- Cash flow overview

---

#### 4.2.3 ORG_ADMIN (Operations Level)

**Scope**: Day-to-day operations & user management

**Responsibilities**:
- Create & manage projects
- User management (create, disable, assign roles)
- Assign project managers
- Configure organization settings
- Manage company profiles
- Close or pause projects

**Key Capabilities**:
- `PROJECT_CREATE`
- `PROJECT_UPDATE`
- `PROJECT_ASSIGN_PM`
- `PROJECT_CLOSE`
- `PROJECT_PAUSE`
- `USER_CREATE`
- `USER_DISABLE`
- `USER_ASSIGN_ROLE`
- `COMPANY_CONFIGURE`
- `SETTINGS_MANAGE`

**Dashboard Metrics**:
- Project status overview
- User activity
- System health
- Recent activities

---

#### 4.2.4 PROJECT_MANAGER (Delivery Level)

**Scope**: Assigned projects & teams

**Responsibilities**:
- Manage assigned projects
- Create & assign tasks to supervisors
- Request budgets for projects
- Deploy workers to projects
- Track project progress
- Submit project reports

**Key Capabilities**:
- `PROJECT_VIEW_OPERATIONAL`
- `TASK_CREATE`
- `TASK_ASSIGN`
- `WORKER_ASSIGN`
- `WORKER_REMOVE`
- `BUDGET_REQUEST_CREATE`
- `BUDGET_VIEW_INTERNAL`
- `PROGRESS_UPDATE`
- `REPORT_SUBMIT`

**Dashboard Metrics**:
- Assigned projects
- Task completion rate
- Budget consumption
- Worker deployment
- Pending tasks

---

#### 4.2.5 SITE_SUPERVISOR (Field Level)

**Scope**: On-site operations & attendance

**Responsibilities**:
- Mark daily attendance
- Assign tasks to workers on-site
- Upload daily logs/photos
- Approve overtime requests
- Monitor site activities

**Key Capabilities**:
- `PROJECT_VIEW_OPERATIONAL`
- `TASK_ASSIGN`
- `ATTENDANCE_MARK`
- `ATTENDANCE_APPROVE`
- `DAILY_LOG_UPLOAD`

**Dashboard Metrics**:
- Today's attendance
- Active site workers
- Pending tasks
- Site-specific alerts

---

#### 4.2.6 HR_MANAGER (Workforce Level)

**Scope**: Worker & employee management

**Responsibilities**:
- Create & manage worker profiles
- Edit worker information
- Set salaries & wages
- Manage worker categories
- Prepare payroll data
- Audit attendance records

**Key Capabilities**:
- `WORKER_PROFILE_CREATE`
- `WORKER_PROFILE_EDIT`
- `WORKER_DEACTIVATE`
- `WORKER_SET_SALARY`
- `WORKER_VIEW_FULL`
- `ATTENDANCE_AUDIT`
- `PAYROLL_PREPARE`

**Dashboard Metrics**:
- Total workers
- Active vs inactive
- Salary distribution
- Attendance compliance
- Document expiry alerts

---

#### 4.2.7 ACCOUNTANT (Financial Level)

**Scope**: Billing, invoicing & payroll

**Responsibilities**:
- Create & send invoices
- Record payments
- Process payroll
- Disburse approved budgets
- Generate financial reports
- Manage allowances

**Key Capabilities**:
- `BUDGET_DISBURSE`
- `INVOICE_CREATE`
- `INVOICE_SEND`
- `INVOICE_RECORD_PAYMENT`
- `INVOICE_CLOSE`
- `PAYROLL_PROCESS`
- `PAYROLL_VIEW`
- `FINANCE_REPORT_EXPORT`
- `BUDGET_VIEW_INTERNAL`

**Dashboard Metrics**:
- Invoices pending payment
- Outstanding receivables
- Payroll status
- Budget disbursement
- Revenue trends

---

#### 4.2.8 WORKER (Execution Level)

**Scope**: Self-service tasks & attendance

**Responsibilities**:
- View assigned tasks
- Update task progress
- Mark own attendance (mobile)
- View payslips
- View own profile

**Key Capabilities**:
- `TASK_VIEW`
- `TASK_UPDATE_PROGRESS`
- `ATTENDANCE_SELF_MARK`
- `PAYSLIP_VIEW`

**Dashboard Metrics**:
- Assigned tasks
- Attendance record
- Earnings (current month)
- Upcoming tasks

---

#### 4.2.9 CLIENT_USER (External Level)

**Scope**: View own projects & invoices

**Responsibilities**:
- View project progress
- See milestones & completion
- View invoices & payment status
- Download reports

**Key Capabilities**:
- `PROJECT_VIEW_EXTERNAL`
- `MILESTONE_VIEW`
- `INVOICE_VIEW_SUMMARY`
- `PAYMENT_VIEW_STATUS`

**Dashboard Metrics**:
- Project progress
- Milestone status
- Invoice summary
- Payment history

---

## 5. Features by Role

### 5.1 Feature Matrix

| Feature | Super Admin | Owner | Admin | PM | Supervisor | HR | Accountant | Worker | Client |
|---------|:-----------:|:-----:|:-----:|:--:|:----------:|:--:|:----------:|:------:|:------:|
| **Tenant Management** |||||||||
| Create Tenants | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Suspend/Activate Tenants | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Platform Analytics | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **User Management** |||||||||
| Create Users | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Assign Roles | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Disable Users | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Users | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Project Management** |||||||||
| Create Projects | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve Projects | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Update Projects | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Assign PM | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View All Projects | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Assigned Projects | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Close/Pause Projects | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Task Management** |||||||||
| Create Tasks | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Assign Tasks | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Tasks | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Update Task Progress | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Worker Management** |||||||||
| Create Worker Profiles | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Edit Worker Profiles | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Assign Workers to Projects | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Set Salaries | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| View Full Worker Details | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Deactivate Workers | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Attendance** |||||||||
| Mark Attendance | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Approve Attendance | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Audit Attendance | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| View All Attendance | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Budget Management** |||||||||
| Request Budget | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve Budget | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Disburse Budget | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| View Budget Summary | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Budget Internal | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Invoicing & Billing** |||||||||
| Create Invoices | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Send Invoices | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Record Payments | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| View Invoices (Summary) | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Close Invoices | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Payroll** |||||||||
| Prepare Payroll | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Process Payroll | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| View Payroll Summary | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Full Payroll | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| View Own Payslip | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Inventory** |||||||||
| Create Inventory | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Inventory | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Update Inventory | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Claim Inventory | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Approve Claims | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Clients** |||||||||
| Create Clients | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Update Clients | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Clients | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Reports** |||||||||
| Export Strategic Reports | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Financial Reports | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| View HR Reports | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| View Attendance Reports | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Submit Project Reports | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Settings** |||||||||
| Manage Organization Settings | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Configure Companies | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Settings | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Daily Logs** |||||||||
| Upload Daily Logs | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Daily Logs | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

### 5.2 Detailed Feature Breakdown by Role

#### 5.2.1 Super Admin Features

**Dashboard**:
- Platform-wide metrics
- Total organizations
- Active subscriptions
- System health
- Usage analytics per tenant

**Organization Management**:
- Create new tenants
- Suspend/activate tenants
- Assign subscription plans
- View tenant usage metrics
- Monitor billing

**Platform Configuration**:
- Feature flags
- System-wide settings
- Platform announcements

---

#### 5.2.2 Organization Owner Features

**Dashboard**:
- Revenue & profit analysis
- All projects overview
- Budget utilization
- Financial health score
- Top performing projects

**Projects**:
- View all projects (strategic view)
- Approve new projects
- Review project financials
- Monitor project profitability

**Budget**:
- Approve/reject budget requests
- View budget summary across all projects
- Monitor spending trends

**Reports**:
- Export strategic reports
- Financial analysis
- Profitability reports
- Cash flow analysis

**Payroll/Invoices**:
- View summary only (no editing)
- Monitor outstanding payments
- Review payroll summaries

---

#### 5.2.3 Organization Admin Features

**Dashboard**:
- Active projects count
- Recent user activities
- System alerts
- Pending approvals

**User Management**:
- Create new users
- Assign roles to users
- Disable/enable users
- View user list
- Reset passwords

**Project Management**:
- Create new projects
- Update project details
- Assign project managers
- Close or pause projects
- View all projects

**Company Management**:
- Add/edit company profiles
- Configure company settings
- Manage multiple companies

**Settings**:
- Organization settings
- Configure roles (future)
- System preferences

**Clients**:
- Create/update clients
- View client details

**Inventory**:
- Full inventory management
- Add/edit items
- View stock levels

**Attendance**:
- View all attendance records
- Generate attendance reports

---

#### 5.2.4 Project Manager Features

**Dashboard**:
- Assigned projects
- Task completion rate
- Budget status
- Worker deployment

**Projects**:
- View assigned projects (operational view)
- Update project progress
- Manage milestones
- Track deliverables

**Task Management**:
- Create tasks
- Assign tasks to supervisors/workers
- Monitor task progress
- Set task priorities

**Worker Assignment**:
- Assign workers to projects
- Remove workers from projects
- View worker deployment

**Budget**:
- Create budget requests
- View internal budget details
- Track budget consumption

**Clients**:
- View client details
- Communicate with clients

**Subcontractors**:
- Manage subcontractors
- Create/manage bids

**Attendance**:
- View team attendance
- Monitor attendance patterns

**Reports**:
- Submit project reports
- Generate progress reports

---

#### 5.2.5 Site Supervisor Features

**Dashboard**:
- Today's attendance
- Active site workers
- Assigned tasks
- Site alerts

**Attendance**:
- Mark daily attendance
- Approve overtime requests
- View team attendance

**Task Management**:
- View assigned tasks
- Assign tasks to workers
- Update task status

**Daily Logs**:
- Upload daily site logs
- Add photos/notes
- Track daily activities

**Workers**:
- View worker list (on site)
- Monitor worker performance

---

#### 5.2.6 HR Manager Features

**Dashboard**:
- Total workers count
- Active vs inactive
- Salary distribution
- Document expiry alerts

**Worker Management**:
- Create worker profiles
- Edit worker information
- Set salaries & wages
- Deactivate workers
- View full worker details

**Attendance**:
- Audit attendance records
- Generate attendance reports
- Identify anomalies

**Payroll**:
- Prepare payroll data
- Verify worker salaries
- Review payroll summaries

**Documents**:
- Track worker documents
- Document expiry alerts
- Compliance management

---

#### 5.2.7 Accountant Features

**Dashboard**:
- Pending invoices
- Outstanding receivables
- Payroll status
- Revenue trends

**Invoicing**:
- Create invoices
- Send invoices to clients
- Record payments
- Close invoices
- Track payment status

**Payroll**:
- Process payroll
- Generate payslips
- View payroll history
- Manage allowances

**Budget**:
- Disburse approved budgets
- Track budget disbursements
- View internal budget details

**Reports**:
- Export financial reports
- Revenue analysis
- Expense tracking
- Profitability analysis

**Allowances**:
- Create allowances
- Track allowance payments

---

#### 5.2.8 Worker Features

**Dashboard**:
- Assigned tasks
- Attendance record
- Current month earnings
- Upcoming tasks

**Tasks**:
- View assigned tasks
- Update task progress
- Mark tasks complete
- View task details

**Attendance**:
- Mark self-attendance (mobile)
- View own attendance history
- Check attendance status

**Payslips**:
- View payslips
- Download payslips
- View earnings breakdown

**Profile**:
- View own profile
- Update personal information

---

#### 5.2.9 Client User Features

**Dashboard**:
- Project progress
- Milestone status
- Invoice summary
- Payment history

**Projects**:
- View assigned projects
- Track project progress
- View milestones
- Download project reports

**Invoices**:
- View invoices
- Check payment status
- Download invoices

**Payments**:
- View payment history
- Check payment status

---

## 6. Backend Architecture

### 6.1 Package Structure

```
com.construction.erp/
├── ConstructionErpApplication.java          # Main application class
├── admin/                                    # Admin-specific features
│   ├── controller/
│   └── service/
├── attendance/                               # Attendance management
│   ├── controller/
│   │   ├── AttendanceController.java
│   │   └── PublicHolidayController.java
│   ├── entity/
│   ├── service/
│   └── repository/
├── audit/                                    # Audit logging
│   ├── entity/
│   ├── service/
│   └── repository/
├── auth/                                     # Authentication & authorization
│   ├── controller/
│   │   ├── AuthController.java
│   │   ├── RoleController.java
│   │   └── AdminController.java
│   ├── entity/
│   │   ├── User.java
│   │   └── Role.java
│   ├── enums/
│   │   ├── UserRole.java
│   │   ├── Capability.java
│   │   └── UserStatus.java
│   ├── service/
│   │   ├── AuthService.java
│   │   ├── RoleCapabilityService.java
│   │   └── RoleManagementService.java
│   ├── repository/
│   │   ├── UserRepository.java
│   │   └── RoleRepository.java
│   └── dto/
├── billing/                                  # Invoicing & billing
│   ├── controller/
│   │   ├── InvoiceController.java
│   │   ├── BillingController.java
│   │   └── AllowanceController.java
│   ├── entity/
│   │   ├── Invoice.java
│   │   ├── InvoicePayment.java
│   │   ├── Billing.java
│   │   └── Allowance.java
│   ├── service/
│   │   ├── InvoiceService.java
│   │   ├── BillingService.java
│   │   └── AllowanceService.java
│   ├── repository/
│   └── enums/
├── budget/                                   # Budget management
│   ├── controller/
│   ├── entity/
│   ├── service/
│   └── repository/
├── client/                                   # Client management
│   ├── controller/
│   │   ├── ClientController.java
│   │   └── ClientPortalController.java
│   ├── entity/
│   │   └── Client.java
│   ├── service/
│   └── repository/
├── common/                                   # Common utilities
│   ├── entity/
│   │   └── BaseEntity.java                  # Base entity with tenant_id
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java
│   │   ├── ResourceNotFoundException.java
│   │   └── UnauthorizedException.java
│   ├── service/
│   │   ├── EmailService.java
│   │   ├── StorageService.java
│   │   └── CircuitBreakerService.java
│   └── validation/
├── config/                                   # Configuration classes
│   ├── SecurityConfig.java
│   ├── WebMvcConfig.java
│   ├── WebSocketConfig.java
│   ├── RedisConfig.java
│   ├── JpaAuditingConfig.java
│   └── RateLimitFilter.java
├── contract/                                 # Contract management
│   ├── controller/
│   ├── entity/
│   │   ├── Contract.java
│   │   └── ContractRate.java
│   ├── service/
│   └── repository/
├── dailylog/                                 # Daily site logs
│   ├── entity/
│   ├── service/
│   └── repository/
├── dashboard/                                # Dashboard services
│   ├── controller/
│   │   ├── DashboardController.java
│   │   └── OwnerDashboardController.java
│   ├── service/
│   └── dto/
├── employee/                                 # Employee management
│   ├── controller/
│   │   ├── EmployeeController.java
│   │   ├── EmployeeRequestController.java
│   │   └── EmployeeProjectController.java
│   ├── entity/
│   │   ├── Employee.java
│   │   ├── LeaveRequest.java
│   │   └── PerformanceReview.java
│   ├── service/
│   │   ├── EmployeeService.java
│   │   └── LeaveWorkflowService.java
│   ├── repository/
│   └── event/
├── hr/                                       # HR-specific features
│   └── controller/
│       └── HRWorkerController.java
├── inventory/                                # Inventory management
│   ├── controller/
│   │   ├── InventoryController.java
│   │   └── InventoryClaimController.java
│   ├── entity/
│   │   ├── Inventory.java
│   │   └── InventoryClaim.java
│   ├── service/
│   └── repository/
├── milestone/                                # Project milestones
│   ├── controller/
│   ├── entity/
│   ├── service/
│   └── repository/
├── notification/                             # Notification system
│   ├── controller/
│   │   ├── NotificationController.java
│   │   └── NotificationPreferenceController.java
│   ├── entity/
│   ├── service/
│   └── repository/
├── organization/                             # Organization management
│   ├── controller/
│   │   ├── OrganizationController.java
│   │   ├── CompanyController.java
│   │   └── AuditLogController.java
│   ├── entity/
│   ├── service/
│   └── repository/
├── payroll/                                  # Payroll management
│   ├── controller/
│   ├── entity/
│   ├── service/
│   └── repository/
├── project/                                  # Project management
│   ├── controller/
│   ├── entity/
│   │   ├── Project.java
│   │   └── ProjectFinancialSnapshot.java
│   ├── service/
│   └── repository/
├── report/                                   # Reporting
│   ├── controller/
│   ├── service/
│   └── dto/
├── saas/                                     # SaaS/Platform features
│   ├── controller/
│   │   ├── SuperAdminController.java
│   │   └── PlatformBillingController.java
│   └── service/
├── security/                                 # Security features
│   ├── TenantContext.java
│   ├── TenantAspect.java
│   ├── GovernanceEngine.java
│   └── annotation/
│       └── RequireCapability.java
├── settings/                                 # Settings management
│   ├── controller/
│   ├── entity/
│   ├── service/
│   └── repository/
├── site/                                     # Site management
│   ├── controller/
│   ├── entity/
│   ├── service/
│   └── repository/
├── subcontractor/                            # Subcontractor management
│   ├── controller/
│   ├── entity/
│   ├── service/
│   └── repository/
├── supervisor/                               # Supervisor-specific features
│   └── controller/
└── worker/                                   # Worker management
    ├── controller/
    │   ├── WorkerController.java
    │   ├── WorkerDocumentController.java
    │   ├── WorkerDeploymentController.java
    │   └── WorkerCategoryController.java
    ├── entity/
    │   ├── Worker.java
    │   ├── WorkerDocument.java
    │   ├── WorkerDeployment.java
    │   └── WorkerCategory.java
    ├── service/
    └── repository/
```

### 6.2 Key Design Patterns

#### 6.2.1 Layered Architecture

```
Controller → Service → Repository → Database
    ↓          ↓
   DTO    Event Publisher
```

- **Controllers**: Handle HTTP requests, validate input, return responses
- **Services**: Business logic, transactions, event publishing
- **Repositories**: Data persistence using JPA
- **DTOs**: Data Transfer Objects for API contracts

#### 6.2.2 Multi-Tenancy Pattern

**BaseEntity.java**:
```java
@MappedSuperclass
@FilterDef(name = "tenantFilter", parameters = @ParamDef(name = "tenantId", type = UUID.class))
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public abstract class BaseEntity {
    @Id
    @GeneratedValue(generator = "UUID")
    private UUID id;
    
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
    
    // Audit fields
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "is_deleted")
    private Boolean isDeleted = false;
}
```

**TenantContext.java**:
```java
public class TenantContext {
    private static final ThreadLocal<UUID> currentTenant = new ThreadLocal<>();
    
    public static void setCurrentTenant(UUID tenantId) {
        currentTenant.set(tenantId);
    }
    
    public static UUID getCurrentTenant() {
        return currentTenant.get();
    }
    
    public static void clear() {
        currentTenant.remove();
    }
}
```

**Security Filter**:
- JWT token contains `tenantId`
- On each request, extract `tenantId` from JWT
- Set `TenantContext` for current thread
- Hibernate `@Filter` automatically adds `WHERE tenant_id = ?` to all queries

#### 6.2.3 Capability-Based Authorization

**Capability Enum** (198 capabilities):
```java
public enum Capability {
    // Tenant
    TENANT_CREATE,
    TENANT_SUSPEND,
    TENANT_ACTIVATE,
    
    // Projects
    PROJECT_CREATE,
    PROJECT_APPROVE,
    PROJECT_VIEW_STRATEGIC,
    PROJECT_VIEW_OPERATIONAL,
    
    // Budget
    BUDGET_REQUEST_CREATE,
    BUDGET_REQUEST_APPROVE,
    BUDGET_DISBURSE,
    
    // Workers
    WORKER_ASSIGN,
    WORKER_PROFILE_CREATE,
    WORKER_SET_SALARY,
    
    // ... 198 total capabilities
}
```

**RoleCapabilityService.java**:
```java
@Service
public class RoleCapabilityService {
    private final Map<UserRole, Set<Capability>> roleCapabilities;
    
    public RoleCapabilityService() {
        roleCapabilities = new EnumMap<>(UserRole.class);
        
        // Map roles to capabilities
        roleCapabilities.put(UserRole.SUPER_ADMIN, EnumSet.of(
            Capability.TENANT_CREATE,
            Capability.TENANT_SUSPEND,
            // ...
        ));
        
        roleCapabilities.put(UserRole.ORGANIZATION_OWNER, EnumSet.of(
            Capability.PROJECT_APPROVE,
            Capability.BUDGET_REQUEST_APPROVE,
            // ...
        ));
        
        // ... other roles
    }
    
    public Set<Capability> getCapabilitiesForRole(UserRole role) {
        return roleCapabilities.getOrDefault(role, EnumSet.noneOf(Capability.class));
    }
}
```

**Authorization Annotation**:
```java
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RequireCapability {
    Capability[] value();
    boolean requireAll() default false;
}
```

**Usage in Controller**:
```java
@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    
    @PostMapping
    @RequireCapability(Capability.PROJECT_CREATE)
    public ResponseEntity<ProjectResponse> createProject(@RequestBody ProjectRequest request) {
        // Implementation
    }
    
    @PostMapping("/{id}/approve")
    @RequireCapability(Capability.PROJECT_APPROVE)
    public ResponseEntity<Void> approveProject(@PathVariable UUID id) {
        // Implementation
    }
}
```

#### 6.2.4 Event-Driven Pattern

**Domain Event**:
```java
@Getter
@AllArgsConstructor
public abstract class DomainEvent {
    private final UUID eventId;
    private final LocalDateTime occurredAt;
    private final UUID tenantId;
    private final String eventType;
}
```

**Event Publisher**:
```java
@Component
public class EventPublisher {
    
    @Autowired
    private ApplicationEventPublisher applicationEventPublisher;
    
    public void publish(DomainEvent event) {
        applicationEventPublisher.publishEvent(event);
    }
}
```

**Event Listener**:
```java
@Component
public class LeaveRequestedEventListener {
    
    @EventListener
    @Async
    public void handleLeaveRequested(LeaveRequestedEvent event) {
        // Send notification to manager
        // Update leave balance
        // Trigger approval workflow
    }
}
```

---

## 7. Frontend Architecture

### 7.1 Directory Structure

```
frontend/src/
├── App.jsx                                   # Root component
├── main.jsx                                  # Entry point
├── index.css                                 # Global styles
├── theme.js                                  # MUI theme config
├── assets/                                   # Images, icons
├── components/                               # Reusable components
│   ├── ErrorBoundary.jsx
│   ├── NotificationBell.jsx
│   ├── dashboards/
│   ├── employee/
│   ├── shared/
│   │   ├── LoadingSpinner.jsx
│   │   ├── DataTable.jsx
│   │   └── ConfirmDialog.jsx
│   └── ui/
│       ├── Button.jsx
│       ├── Card.jsx
│       └── Modal.jsx
├── config/                                   # Configuration files
│   ├── constants.js
│   └── roleConfig.js                         # Capability navigation config
├── context/                                  # Global state management
│   ├── AuthContext.jsx                       # Auth state
│   └── CapabilityContext.jsx                 # Capability checking
├── hooks/                                    # Custom React hooks
│   ├── useForm.js
│   ├── useNotifications.js
│   ├── usePermissions.js
│   └── useWebSocket.js
├── layouts/                                  # Page layouts
│   └── DashboardLayout.jsx
├── modules/                                  # Feature modules
│   ├── attendance/
│   ├── billing/
│   ├── clients/
│   ├── inventory/
│   ├── projects/
│   ├── reports/
│   ├── subcontractors/
│   └── workers/
├── pages/                                    # Page components
│   ├── Dashboard.jsx
│   ├── admin/                                # Super Admin pages
│   │   ├── AdminDashboardPage.jsx
│   │   ├── TenantsPage.jsx
│   │   ├── UsageAnalyticsPage.jsx
│   │   └── SystemHealthPage.jsx
│   ├── auth/                                 # Authentication
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── ActivationPage.jsx
│   ├── dashboards/                           # Role-specific dashboards
│   │   ├── SuperAdminDashboard.jsx
│   │   ├── OwnerDashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── ManagerDashboard.jsx
│   │   ├── SiteManagerDashboard.jsx
│   │   ├── HRDashboard.jsx
│   │   ├── AccountsDashboard.jsx
│   │   └── EmployeeDashboard.jsx
│   ├── tenant/                               # Tenant-specific pages
│   │   ├── owner/
│   │   │   └── BudgetApprovalsPage.jsx
│   │   ├── admin/
│   │   │   ├── AdminProjectsPage.jsx
│   │   │   ├── AdminWorkersPage.jsx
│   │   │   ├── AdminClientsPage.jsx
│   │   │   ├── AdminInventoryPage.jsx
│   │   │   ├── AdminInvoicesPage.jsx
│   │   │   ├── CompanyManagementPage.jsx
│   │   │   └── AdminSettingsPage.jsx
│   │   ├── manager/
│   │   │   ├── ManagerProjectsPage.jsx
│   │   │   ├── BudgetRequestPage.jsx
│   │   │   ├── ManagerClientsPage.jsx
│   │   │   ├── ManagerTaskPage.jsx
│   │   │   └── ManagerAttendancePage.jsx
│   │   ├── supervisor/
│   │   │   ├── SupervisorAttendancePage.jsx
│   │   │   ├── SupervisorProjectsPage.jsx
│   │   │   └── SupervisorTaskPage.jsx
│   │   ├── hr/
│   │   │   ├── HRWorkersPage.jsx
│   │   │   ├── SalaryManagementPage.jsx
│   │   │   └── HRWorkerProfilePage.jsx
│   │   ├── accountant/
│   │   │   ├── AccountantInvoicesPage.jsx
│   │   │   └── AccountantBudgetTasksPage.jsx
│   │   └── worker/
│   │       └── WorkerTaskPage.jsx
│   ├── projects/
│   ├── workers/
│   ├── billing/
│   ├── inventory/
│   ├── reports/
│   └── settings/
├── services/                                 # API service layer
│   ├── api.js                                # Axios instance
│   ├── attendanceService.js
│   ├── authService.js
│   ├── billingService.js
│   ├── budgetService.js
│   ├── clientService.js
│   ├── employeeService.js
│   ├── inventoryService.js
│   ├── invoiceService.js
│   ├── notificationService.js
│   ├── projectService.js
│   ├── reportService.js
│   ├── settingsService.js
│   └── workerService.js
├── theme/                                    # Material-UI theming
│   ├── colors.js
│   └── typography.js
└── utils/                                    # Utility functions
    ├── formatters.js
    ├── validators.js
    └── constants.js
```

### 7.2 Routing Structure

**Route Protection**:
```javascript
// App.jsx
<Route element={<ProtectedRoute allowedCapabilities={['PROJECT_CREATE']} />}>
  <Route path="/app/admin/projects" element={<AdminProjectsPage />} />
</Route>
```

**Capability-Based Navigation**:
```javascript
// roleConfig.js
export const getMenuItemsForUser = (hasCapability) => {
    if (!hasCapability) return [];

    if (hasCapability('TENANT_CREATE')) return CAPABILITY_MENUS.PLATFORM;
    if (hasCapability('PROJECT_APPROVE')) return CAPABILITY_MENUS.STRATEGIC;
    if (hasCapability('USER_CREATE')) return CAPABILITY_MENUS.ADMIN;
    if (hasCapability('WORKER_ASSIGN')) return CAPABILITY_MENUS.DELIVERY;
    // ... other roles
};
```

### 7.3 State Management

**AuthContext** (Global Auth State):
```javascript
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [capabilities, setCapabilities] = useState([]);
    
    const login = async (email, password) => {
        const response = await authService.login(email, password);
        setUser(response.user);
        setCapabilities(response.capabilities);
        localStorage.setItem('token', response.token);
    };
    
    const logout = () => {
        setUser(null);
        setCapabilities([]);
        localStorage.removeItem('token');
    };
    
    const hasCapability = (capability) => {
        return capabilities.includes(capability);
    };
    
    return (
        <AuthContext.Provider value={{ user, loading, capabilities, hasCapability, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
```

---

## 8. Database Schema

### 8.1 Core Tables

#### 8.1.1 organizations (Tenants)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique tenant ID |
| name | VARCHAR(200) | NOT NULL | Organization name |
| address | VARCHAR(500) | NULL | Full address |
| phone | VARCHAR(20) | NULL | Contact phone |
| email | VARCHAR(100) | NULL | Contact email |
| country | VARCHAR(50) | NOT NULL | Country code |
| tax_rate | DOUBLE | NULL | GST/SST rate |
| subscription_plan | VARCHAR(50) | NULL | FREE/BASIC/PREMIUM |
| subscription_status | VARCHAR(20) | NULL | ACTIVE/EXPIRED/TRIAL |
| subscription_start_date | DATETIME | NULL | Subscription start |
| subscription_end_date | DATETIME | NULL | Subscription end |
| is_active | BOOLEAN | DEFAULT TRUE | Organization status |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | NULL | Update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_org_active` ON (is_active)
- `idx_org_subscription` ON (subscription_status)

---

#### 8.1.2 users

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique user ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| email | VARCHAR(100) | UNIQUE, NOT NULL | User email |
| password | VARCHAR(255) | NOT NULL | BCrypt hashed password |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| phone | VARCHAR(20) | NULL | Contact phone |
| enabled | BOOLEAN | DEFAULT TRUE | Account enabled |
| email_verified | BOOLEAN | DEFAULT FALSE | Email verified |
| profile_image | VARCHAR(500) | NULL | Profile image URL |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | NULL | Update timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_user_email` ON (email)
- `idx_user_tenant` ON (tenant_id)

---

#### 8.1.3 roles

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique role ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| name | VARCHAR(50) | NOT NULL | Role name |
| description | VARCHAR(255) | NULL | Role description |
| is_system_role | BOOLEAN | DEFAULT FALSE | System role flag |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Constraints**:
- UNIQUE(tenant_id, name)

---

#### 8.1.4 user_roles (Junction Table)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | UUID | FK → users.id | User reference |
| role_id | UUID | FK → roles.id | Role reference |
| assigned_at | DATETIME | DEFAULT NOW | Assignment timestamp |

**Primary Key**: (user_id, role_id)

---

#### 8.1.5 projects

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique project ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| project_name | VARCHAR(200) | NOT NULL | Project name |
| project_code | VARCHAR(50) | NULL | Project code |
| client_id | UUID | NULL, FK | Client reference |
| project_manager_id | UUID | NULL, FK | PM reference |
| start_date | DATE | NULL | Project start date |
| end_date | DATE | NULL | Project end date |
| budget | DECIMAL(15,2) | NULL | Total budget |
| status | VARCHAR(50) | NOT NULL | DRAFT/ACTIVE/COMPLETED |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_project_tenant` ON (tenant_id)
- `idx_project_status` ON (status)
- `idx_project_pm` ON (project_manager_id)

---

#### 8.1.6 workers

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique worker ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| email | VARCHAR(100) | NULL | Email |
| phone | VARCHAR(20) | NOT NULL | Contact phone |
| worker_category_id | UUID | NULL, FK | Category reference |
| daily_rate | DECIMAL(10,2) | NULL | Daily wage rate |
| status | VARCHAR(50) | DEFAULT 'ACTIVE' | ACTIVE/INACTIVE |
| hire_date | DATE | NULL | Hire date |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_worker_tenant` ON (tenant_id)
- `idx_worker_status` ON (status)

---

#### 8.1.7 attendance

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique attendance ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| worker_id | UUID | NOT NULL, FK | Worker reference |
| project_id | UUID | NULL, FK | Project reference |
| attendance_date | DATE | NOT NULL | Attendance date |
| check_in_time | TIME | NULL | Check-in time |
| check_out_time | TIME | NULL | Check-out time |
| status | VARCHAR(50) | NOT NULL | PRESENT/ABSENT/LEAVE |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |

**Indexes**:
- `idx_attendance_tenant` ON (tenant_id)
- `idx_attendance_worker` ON (worker_id)
- `idx_attendance_date` ON (attendance_date)
- `idx_attendance_project` ON (project_id)

---

#### 8.1.8 invoices

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique invoice ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| project_id | UUID | NULL, FK | Project reference |
| client_id | UUID | NOT NULL, FK | Client reference |
| invoice_number | VARCHAR(50) | UNIQUE, NOT NULL | Invoice number |
| invoice_date | DATE | NOT NULL | Invoice date |
| due_date | DATE | NULL | Payment due date |
| subtotal | DECIMAL(15,2) | NOT NULL | Subtotal amount |
| tax_amount | DECIMAL(15,2) | NULL | Tax amount |
| total_amount | DECIMAL(15,2) | NOT NULL | Total amount |
| status | VARCHAR(50) | DEFAULT 'DRAFT' | DRAFT/SENT/PAID/OVERDUE |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_invoice_tenant` ON (tenant_id)
- `idx_invoice_status` ON (status)
- `idx_invoice_client` ON (client_id)

---

#### 8.1.9 inventory

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique inventory ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| item_name | VARCHAR(200) | NOT NULL | Item name |
| item_code | VARCHAR(50) | NULL | Item code |
| category | VARCHAR(100) | NULL | Category |
| quantity | DECIMAL(10,2) | DEFAULT 0 | Current quantity |
| unit | VARCHAR(20) | NOT NULL | Unit (pcs, kg, m3) |
| unit_price | DECIMAL(10,2) | NULL | Price per unit |
| min_stock_level | DECIMAL(10,2) | NULL | Minimum stock level |
| project_id | UUID | NULL, FK | Assigned project |
| status | VARCHAR(50) | DEFAULT 'AVAILABLE' | AVAILABLE/CLAIMED |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |

**Indexes**:
- `idx_inventory_tenant` ON (tenant_id)
- `idx_inventory_project` ON (project_id)
- `idx_inventory_status` ON (status)

---

#### 8.1.10 payroll

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique payroll ID |
| tenant_id | UUID | NOT NULL, FK | Organization reference |
| worker_id | UUID | NOT NULL, FK | Worker reference |
| payroll_month | DATE | NOT NULL | Payroll month (YYYY-MM-01) |
| days_worked | INT | DEFAULT 0 | Total days worked |
| overtime_hours | DECIMAL(5,2) | DEFAULT 0 | Overtime hours |
| basic_salary | DECIMAL(10,2) | NOT NULL | Basic salary |
| overtime_pay | DECIMAL(10,2) | DEFAULT 0 | Overtime payment |
| allowances | DECIMAL(10,2) | DEFAULT 0 | Allowances |
| deductions | DECIMAL(10,2) | DEFAULT 0 | Deductions |
| net_salary | DECIMAL(10,2) | NOT NULL | Net salary |
| status | VARCHAR(50) | DEFAULT 'PENDING' | PENDING/PROCESSED/PAID |
| processed_date | DATETIME | NULL | Processing date |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |

**Indexes**:
- `idx_payroll_tenant` ON (tenant_id)
- `idx_payroll_worker` ON (worker_id)
- `idx_payroll_month` ON (payroll_month)

---

### 8.2 Entity Relationships

```mermaid
erDiagram
    ORGANIZATION ||--o{ USER : "employs"
    ORGANIZATION ||--o{ PROJECT : "owns"
    ORGANIZATION ||--o{ WORKER : "hires"
    ORGANIZATION ||--o{ INVOICE : "issues"
    USER ||--o{ PROJECT : "manages"
    USER }o--o{ ROLE : "assigned"
    PROJECT ||--o{ ATTENDANCE : "tracks"
    PROJECT ||--o{ BUDGET : "has"
    PROJECT ||--o{ MILESTONE : "defines"
    PROJECT }o--|| CLIENT : "for"
    WORKER ||--o{ ATTENDANCE : "records"
    WORKER ||--o{ PAYROLL : "receives"
    INVOICE ||--o{ INVOICE_PAYMENT : "has"
    INVENTORY ||--o{ INVENTORY_CLAIM : "claimed_in"
```

---

## 9. API Endpoints

### 9.1 Authentication Endpoints

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/api/auth/register` | Register new user/organization | Public |
| POST | `/api/auth/login` | Login user | Public |
| POST | `/api/auth/refresh` | Refresh JWT token | Authenticated |
| POST | `/api/auth/logout` | Logout user | Authenticated |
| GET | `/api/auth/me` | Get current user profile | Authenticated |
| PUT | `/api/auth/profile` | Update user profile | Authenticated |
| POST | `/api/auth/change-password` | Change password | Authenticated |

---

### 9.2 Platform Admin Endpoints (Super Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/platform/tenants` | List all tenants |
| POST | `/api/platform/tenants` | Create new tenant |
| GET | `/api/platform/tenants/{id}` | Get tenant details |
| PUT | `/api/platform/tenants/{id}` | Update tenant |
| POST | `/api/platform/tenants/{id}/suspend` | Suspend tenant |
| POST | `/api/platform/tenants/{id}/activate` | Activate tenant |
| GET | `/api/platform/analytics` | Platform analytics |
| GET | `/api/platform/usage` | Usage metrics |
| GET | `/api/platform/health` | System health |

---

### 9.3 User Management Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/admin/users` | List users | USER_CREATE |
| POST | `/api/admin/users` | Create user | USER_CREATE |
| GET | `/api/admin/users/{id}` | Get user details | USER_CREATE |
| PUT | `/api/admin/users/{id}` | Update user | USER_CREATE |
| DELETE | `/api/admin/users/{id}` | Deactivate user | USER_DISABLE |
| POST | `/api/admin/users/{id}/assign-role` | Assign role | USER_ASSIGN_ROLE |
| POST | `/api/admin/users/{id}/disable` | Disable user | USER_DISABLE |
| POST | `/api/admin/users/{id}/enable` | Enable user | USER_DISABLE |

---

### 9.4 Project Management Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/projects` | List projects | PROJECT_VIEW_* |
| POST | `/api/projects` | Create project | PROJECT_CREATE |
| GET | `/api/projects/{id}` | Get project details | PROJECT_VIEW_* |
| PUT | `/api/projects/{id}` | Update project | PROJECT_UPDATE |
| DELETE | `/api/projects/{id}` | Delete project | PROJECT_CLOSE |
| POST | `/api/projects/{id}/approve` | Approve project | PROJECT_APPROVE |
| POST | `/api/projects/{id}/close` | Close project | PROJECT_CLOSE |
| POST | `/api/projects/{id}/pause` | Pause project | PROJECT_PAUSE |
| GET | `/api/projects/{id}/workers` | List project workers | WORKER_VIEW_OPERATIONAL |
| POST | `/api/projects/{id}/workers` | Assign worker | WORKER_ASSIGN |
| DELETE | `/api/projects/{id}/workers/{workerId}` | Remove worker | WORKER_REMOVE |

---

### 9.5 Worker Management Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/workers` | List workers | WORKER_VIEW_FULL |
| POST | `/api/workers` | Create worker | WORKER_PROFILE_CREATE |
| GET | `/api/workers/{id}` | Get worker details | WORKER_VIEW_FULL |
| PUT | `/api/workers/{id}` | Update worker | WORKER_PROFILE_EDIT |
| DELETE | `/api/workers/{id}` | Deactivate worker | WORKER_DEACTIVATE |
| PUT | `/api/workers/{id}/salary` | Set worker salary | WORKER_SET_SALARY |
| GET | `/api/workers/{id}/attendance` | Worker attendance | ATTENDANCE_VIEW |
| GET | `/api/workers/{id}/payroll` | Worker payroll | PAYROLL_VIEW |
| GET | `/api/worker-categories` | List worker categories | WORKER_VIEW_FULL |
| POST | `/api/worker-categories` | Create category | COMPANY_CONFIGURE |

---

### 9.6 Attendance Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/attendance` | List attendance | ATTENDANCE_VIEW |
| POST | `/api/attendance` | Mark attendance | ATTENDANCE_MARK |
| GET | `/api/attendance/{id}` | Get attendance details | ATTENDANCE_VIEW |
| PUT | `/api/attendance/{id}` | Update attendance | ATTENDANCE_MARK |
| POST | `/api/attendance/{id}/approve` | Approve attendance | ATTENDANCE_APPROVE |
| GET | `/api/attendance/worker/{workerId}` | Worker attendance history | ATTENDANCE_VIEW |
| GET | `/api/attendance/project/{projectId}` | Project attendance | ATTENDANCE_VIEW |
| GET | `/api/attendance/date/{date}` | Date-wise attendance | ATTENDANCE_VIEW |

---

### 9.7 Budget Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/budgets` | List budget requests | BUDGET_VIEW_INTERNAL |
| POST | `/api/budgets/request` | Create budget request | BUDGET_REQUEST_CREATE |
| GET | `/api/budgets/{id}` | Get budget details | BUDGET_VIEW_INTERNAL |
| POST | `/api/budgets/{id}/approve` | Approve budget | BUDGET_REQUEST_APPROVE |
| POST | `/api/budgets/{id}/reject` | Reject budget | BUDGET_REQUEST_REJECT |
| POST | `/api/budgets/{id}/disburse` | Disburse budget | BUDGET_DISBURSE |
| GET | `/api/budgets/project/{projectId}` | Project budgets | BUDGET_VIEW_INTERNAL |

---

### 9.8 Invoice & Billing Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/invoices` | List invoices | INVOICE_VIEW_SUMMARY |
| POST | `/api/invoices` | Create invoice | INVOICE_CREATE |
| GET | `/api/invoices/{id}` | Get invoice details | INVOICE_VIEW_SUMMARY |
| PUT | `/api/invoices/{id}` | Update invoice | INVOICE_UPDATE |
| DELETE | `/api/invoices/{id}` | Delete invoice | INVOICE_DELETE |
| POST | `/api/invoices/{id}/send` | Send invoice | INVOICE_SEND |
| POST | `/api/invoices/{id}/payment` | Record payment | INVOICE_RECORD_PAYMENT |
| POST | `/api/invoices/{id}/close` | Close invoice | INVOICE_CLOSE |
| GET | `/api/invoices/{id}/pdf` | Download invoice PDF | INVOICE_VIEW_SUMMARY |

---

### 9.9 Payroll Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/payroll` | List payroll records | PAYROLL_VIEW |
| POST | `/api/payroll/prepare` | Prepare payroll | PAYROLL_PREPARE |
| POST | `/api/payroll/process` | Process payroll | PAYROLL_PROCESS |
| GET | `/api/payroll/{id}` | Get payroll details | PAYROLL_VIEW |
| GET | `/api/payroll/worker/{workerId}` | Worker payroll history | PAYROLL_VIEW |
| GET | `/api/payroll/{id}/payslip` | Download payslip | PAYSLIP_VIEW |
| GET | `/api/payroll/month/{month}` | Monthly payroll | PAYROLL_VIEW |

---

### 9.10 Inventory Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/inventory` | List inventory | INVENTORY_VIEW |
| POST | `/api/inventory` | Create inventory item | INVENTORY_CREATE |
| GET | `/api/inventory/{id}` | Get inventory details | INVENTORY_VIEW |
| PUT | `/api/inventory/{id}` | Update inventory | INVENTORY_UPDATE |
| DELETE | `/api/inventory/{id}` | Delete inventory | INVENTORY_DELETE |
| GET | `/api/inventory/claims` | List claims | INVENTORY_CLAIM_VIEW |
| POST | `/api/inventory/claims` | Create claim | INVENTORY_CLAIM_CREATE |
| POST | `/api/inventory/claims/{id}/approve` | Approve claim | INVENTORY_CLAIM_APPROVE |

---

### 9.11 Client Management Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/clients` | List clients | CLIENT_VIEW |
| POST | `/api/clients` | Create client | CLIENT_CREATE |
| GET | `/api/clients/{id}` | Get client details | CLIENT_VIEW |
| PUT | `/api/clients/{id}` | Update client | CLIENT_UPDATE |
| DELETE | `/api/clients/{id}` | Delete client | CLIENT_DELETE |
| GET | `/api/clients/{id}/projects` | Client projects | CLIENT_VIEW |

---

### 9.12 Report Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/reports/financial` | Financial report | REPORT_VIEW_FINANCIAL |
| GET | `/api/reports/hr` | HR report | REPORT_VIEW_HR |
| GET | `/api/reports/attendance` | Attendance report | REPORT_VIEW_ATTENDANCE |
| GET | `/api/reports/profitability` | Profitability analysis | REPORT_VIEW_PROFITABILITY |
| GET | `/api/reports/project/{id}` | Project report | REPORT_SUBMIT |

---

### 9.13 Dashboard Endpoints

| Method | Endpoint | Description | Required Capability |
|--------|----------|-------------|---------------------|
| GET | `/api/dashboard` | General dashboard stats | DASHBOARD_VIEW |
| GET | `/api/owner/dashboard` | Owner dashboard | DASHBOARD_OWNER_VIEW |
| GET | `/api/dashboard/admin` | Admin dashboard | DASHBOARD_ADMIN_VIEW |

---

## 10. Security & Authorization

### 10.1 Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant JWTService
    participant DB

    Client->>API: POST /api/auth/login {email, password}
    API->>DB: Find user by email
    DB-->>API: User data
    API->>API: Verify password (BCrypt)
    API->>JWTService: Generate JWT token
    JWTService-->>API: JWT token (with tenantId, roles, capabilities)
    API-->>Client: {token, user, capabilities}
    
    Client->>API: GET /api/projects (with JWT in header)
    API->>JWTService: Validate JWT
    JWTService-->>API: Valid (extract tenantId, userId, capabilities)
    API->>API: Set TenantContext
    API->>API: Check capability (PROJECT_VIEW_*)
    API->>DB: SELECT * FROM projects WHERE tenant_id = ?
    DB-->>API: Projects data
    API-->>Client: Projects response
```

### 10.2 JWT Token Structure

**Payload**:
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "tenantId": "tenant-uuid",
  "roles": ["ORGANIZATION_OWNER"],
  "capabilities": [
    "PROJECT_APPROVE",
    "BUDGET_REQUEST_APPROVE",
    "INVOICE_VIEW_SUMMARY"
  ],
  "iat": 1710000000,
  "exp": 1710086400
}
```

**Token Expiry**:
- Access Token: 24 hours
- Refresh Token: 7 days

### 10.3 Security Headers

```java
@Configuration
public class SecurityHeadersFilter implements Filter {
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) {
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        httpResponse.setHeader("X-Content-Type-Options", "nosniff");
        httpResponse.setHeader("X-Frame-Options", "DENY");
        httpResponse.setHeader("X-XSS-Protection", "1; mode=block");
        httpResponse.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
        chain.doFilter(request, response);
    }
}
```

### 10.4 Password Policy

- Minimum 8 characters
- BCrypt hashing (strength 10)
- Must contain: uppercase, lowercase, number
- Password reset via email token (valid 1 hour)

### 10.5 Rate Limiting

- Authentication endpoints: 5 requests / minute per IP
- API endpoints: 100 requests / minute per user
- Implemented via Guava RateLimiter

---

## 11. Multi-Tenancy Implementation

### 11.1 Tenant Isolation Strategy

**Approach**: Shared Database with `tenant_id` column

**Pros**:
- Cost-effective (single database)
- Easy to maintain
- Simple backups
- Good query performance with indexes

**Cons**:
- Mixed tenant data in same tables (mitigated by filters)

### 11.2 Implementation Details

**1. BaseEntity with tenant_id**:
```java
@MappedSuperclass
@FilterDef(name = "tenantFilter", parameters = @ParamDef(name = "tenantId", type = UUID.class))
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public abstract class BaseEntity {
    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;
}
```

**2. TenantContext (ThreadLocal)**:
```java
public class TenantContext {
    private static final ThreadLocal<UUID> currentTenant = new ThreadLocal<>();
    
    public static void setCurrentTenant(UUID tenantId) {
        currentTenant.set(tenantId);
    }
    
    public static UUID getCurrentTenant() {
        return currentTenant.get();
    }
}
```

**3. JPA Filter Activation**:
```java
@Aspect
@Component
public class TenantAspect {
    
    @Autowired
    private EntityManager entityManager;
    
    @Before("execution(* com.construction.erp.*.repository.*.*(..))")
    public void enableTenantFilter() {
        UUID tenantId = TenantContext.getCurrentTenant();
        if (tenantId != null) {
            Session session = entityManager.unwrap(Session.class);
            Filter filter = session.enableFilter("tenantFilter");
            filter.setParameter("tenantId", tenantId);
        }
    }
}
```

**4. Security Filter**:
```java
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) {
        String jwt = extractJwtFromRequest(request);
        
        if (jwt != null && jwtTokenProvider.validateToken(jwt)) {
            UUID tenantId = jwtTokenProvider.extractTenantId(jwt);
            TenantContext.setCurrentTenant(tenantId);
            
            // Set authentication
            Authentication authentication = jwtTokenProvider.getAuthentication(jwt);
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }
        
        try {
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }
}
```

### 11.3 Data Isolation Verification

**Query Example**:
```sql
-- Without tenant filter
SELECT * FROM projects;

-- With tenant filter (automatic)
SELECT * FROM projects WHERE tenant_id = '123e4567-e89b-12d3-a456-426614174000';
```

**Cross-Tenant Protection**:
- JWT token contains `tenantId`
- All queries automatically filtered by `tenant_id`
- Cannot access other tenant's data even with valid UUID

---

## 12. Infrastructure & Deployment

### 12.1 Development Environment

**Prerequisites**:
- Java 17+
- Maven 3.9+
- MySQL 8.0
- Redis 7.x
- Node.js 18+
- NPM/Yarn

**Backend Setup**:
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

**Frontend Setup**:
```bash
cd frontend
npm install
npm run dev
```

**Database Setup**:
```sql
CREATE DATABASE construction_erp;
CREATE USER 'erp_user'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON construction_erp.* TO 'erp_user'@'localhost';
FLUSH PRIVILEGES;
```

**Environment Variables** (backend):
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/construction_erp
spring.datasource.username=erp_user
spring.datasource.password=password
spring.redis.host=localhost
spring.redis.port=6379
jwt.secret=your-secret-key
jwt.expiration=86400000
```

### 12.2 Production Deployment

**Docker Compose**:
```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: construction_erp
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      DB_HOST: mysql
      REDIS_HOST: redis
    depends_on:
      - mysql
      - redis

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mysql_data:
```

### 12.3 Monitoring & Observability

**Metrics** (Prometheus + Grafana):
- Request count & latency
- Database connection pool
- Cache hit/miss ratio
- JVM memory & GC

**Health Checks**:
- `/actuator/health` - Application health
- `/actuator/metrics` - Metrics endpoint
- `/actuator/prometheus` - Prometheus format

### 12.4 Backup Strategy

**Database Backups**:
- Daily full backups (automated)
- Transaction log backups (every hour)
- Retention: 30 days

**File Storage Backups**:
- Daily backups of uploaded files
- Retention: 90 days

---

## Conclusion

This document provides a complete, inch-by-inch architectural overview of the Construction ERP system, covering:

✅ **System Architecture** - High-level design, layers, components  
✅ **Technology Stack** - Backend, frontend, infrastructure  
✅ **Role-Based Access Control** - 9 roles with detailed capabilities  
✅ **Features by Role** - Complete feature matrix & implementations  
✅ **Backend Architecture** - Package structure, patterns, services  
✅ **Frontend Architecture** - React structure, routing, state management  
✅ **Database Schema** - 10+ core tables with relationships  
✅ **API Endpoints** - 100+ endpoints across 13 modules  
✅ **Security & Authorization** - JWT, BCrypt, capability-based auth  
✅ **Multi-Tenancy** - Shared database with tenant isolation  
✅ **Infrastructure** - Deployment, monitoring, backups  

This document serves as the **single source of truth** for developers, architects, and stakeholders to understand the complete system from end to end.

---

**Document Version**: 1.0  
**Last Updated**: March 8, 2026  
**Maintained By**: Development Team
