# Leave Approval Workflow Design

## Multi-Tenant Construction ERP - Comprehensive Leave Management System

### Document Overview

This document provides a comprehensive design for the leave approval workflow in the multi-tenant Construction ERP system. The design builds upon the existing architecture documented in:
- [`MULTI_TENANT_ARCHITECTURE.md`](MULTI_TENANT_ARCHITECTURE.md)
- [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md)
- [`RBAC_DESIGN.md`](RBAC_DESIGN.md)
- [`NOTIFICATION_SYSTEM_DESIGN.md`](NOTIFICATION_SYSTEM_DESIGN.md)

---

## 1. Executive Summary

### 1.1 Design Goals

| Goal | Description |
|------|-------------|
| **Multi-Level Approval** | Support approval chains based on leave duration and type |
| **Relationship-Based Notifications** | Notify ONLY the employee's assigned manager, not all managers |
| **Leave Balance Management** | Track and validate leave balances before approval |
| **Business Rule Validation** | Prevent overlapping requests, integrate with holiday calendar |
| **Multi-Tenant Isolation** | Complete tenant isolation via tenant_id on all tables |

### 1.2 Current State Analysis

The existing codebase has:
- Basic [`LeaveRequest`](backend/src/main/java/com/construction/erp/employee/entity/LeaveRequest.java) entity with status tracking
- Basic [`WorkerLeave`](backend/src/main/java/com/construction/erp/worker/entity/WorkerLeave.java) entity
- [`LeaveStatus`](backend/src/main/java/com/construction/erp/worker/enums/LeaveStatus.java) enum: PENDING, APPROVED, REJECTED, CANCELLED
- [`LeaveType`](backend/src/main/java/com/construction/erp/worker/enums/LeaveType.java) enum: ANNUAL_LEAVE, MEDICAL_LEAVE, UNPAID_LEAVE, HOSPITALIZATION, COMPASSIONATE
- [`NotificationService`](backend/src/main/java/com/construction/erp/notification/service/NotificationService.java) with role-based notifications
- Employee entity **WITHOUT manager_id** - this is a critical gap

**Gaps Identified:**
- Employee lacks `manager_id` for hierarchical notifications
- No multi-level approval chain tracking
- No leave balance tracking
- No FLAGGED status for requests needing more info
- Leave types need expansion (Emergency, Maternity/Paternity, Compensatory)
- No business rule validation (overlap, holiday calendar)

---

## 2. Leave Types

### 2.1 Supported Leave Types

| Leave Type | Code | Paid | Requires Approval | Max Days/Year | Description |
|------------|------|------|-------------------|---------------|-------------|
| Annual Leave | ANNUAL | Yes | Yes | 14-30* | Regular vacation leave |
| Sick Leave | SICK | Yes | Yes | 14-60* | Medical illness |
| Emergency Leave | EMERGENCY | Yes | Yes | 3-7* | Family emergencies |
| Unpaid Leave | UNPAID | No | Yes | 30* | Leave without pay |
| Maternity Leave | MATERNITY | Yes | Yes | 90-120* | Pregnancy leave |
| Paternity Leave | PATERNITY | Yes | Yes | 7-14* | New father leave |
| Compensatory Leave | COMPENSATORY | Yes | No | As earned | Time off in lieu |

*Configurable per organization

### 2.2 Leave Type Entity Enhancement

```java
// backend/src/main/java/com/construction/erp/leave/entity/LeaveType.java

@Entity
@Table(name = "leave_types")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveType extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(name = "max_days_per_year")
    private Integer maxDaysPerYear;

    @Column(name = "is_paid")
    private boolean paid = true;

    @Column(name = "requires_approval")
    private boolean requiresApproval = true;

    @Column(name = "min_advance_days")
    private Integer minAdvanceDays;  // Minimum days in advance to apply

    @Column(name = "max_consecutive_days")
    private Integer maxConsecutiveDays;

    @Column(name = "can_emergency_use")
    private boolean canEmergencyUse;

    @Column
    private String description;

    @Column(name = "is_active")
    private boolean active = true;
}
```

---

## 3. Approval States

### 3.1 State Definition

| State | Code | Description |
|-------|------|-------------|
| PENDING | PENDING | Submitted, awaiting first approval |
| FLAGGED | FLAGGED | Needs additional information from applicant |
| APPROVED | APPROVED | Fully approved (all levels complete) |
| REJECTED | REJECTED | Rejected by any approver |
| CANCELLED | CANCELLED | Cancelled by applicant |
| EXPIRED | EXPIRED | Past start date without action |

### 3.2 State Transitions

```mermaid
stateDiagram-v2
    [*] --> PENDING: Submit Request
    PENDING --> FLAGGED: Request More Info
    FLAGGED --> PENDING: Applicant Responds
    PENDING --> APPROVED: Final Approver Approves
    PENDING --> REJECTED: Any Approver Rejects
    PENDING --> CANCELLED: Applicant Cancels
    APPROVED --> CANCELLED: Applicant Cancels (before start)
    REJECTED --> [*]
    APPROVED --> [*]
    CANCELLED --> [*]
    PENDING --> EXPIRED: Past Start Date
```

---

## 4. Multi-Level Approval Workflow

### 4.1 Approval Levels by Duration

| Leave Duration | Level 1 | Level 2 | Level 3 |
|----------------|---------|---------|---------|
| Short Leave (1-2 days) | Direct Manager | - | - |
| Medium Leave (3-7 days) | Direct Manager | HR Manager | - |
| Long Leave (> 7 days) | Direct Manager | HR Manager | Org Admin |
| Urgent (Any duration) | Direct Manager | HR Manager | Org Admin |
| Unpaid Leave (Any) | Direct Manager | HR Manager | - |

### 4.2 Approval Level Configuration

```java
// backend/src/main/java/com/construction/erp/leave/entity/LeaveApprovalLevel.java

@Entity
@Table(name = "leave_approval_levels")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveApprovalLevel extends BaseEntity {

    @Column(nullable = false)
    private String name;  // "Level 1 - Manager", "Level 2 - HR"

    @Column(nullable = false)
    private Integer level;  // 1, 2, 3

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApprovalRoleType roleType;

    @Column(name = "min_days")
    private Integer minDays;  // Minimum days requiring this level

    @Column(name = "max_days")
    private Integer maxDays;  // Maximum days for this level

    @Column(name = "requires_manager_approval")
    private boolean requiresManagerApproval = true;

    @Column(name = "is_active")
    private boolean active = true;

    public enum ApprovalRoleType {
        DIRECT_MANAGER,    // Employee's direct manager
        HR_MANAGER,        // Any HR Manager
        ORG_ADMIN,         // Organization Admin
        PROJECT_MANAGER    // Project Manager (for workers)
    }
}
```

---

## 5. Database Schema Extensions

### 5.1 Employee Manager Relationship (CRITICAL - Migration Required)

```sql
-- Add manager_id to employees table
ALTER TABLE employees 
ADD COLUMN manager_id CHAR(36) NULL,
ADD CONSTRAINT fk_employee_manager 
FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL;

CREATE INDEX idx_employee_manager ON employees(manager_id);
```

```java
// Add to Employee entity
@Entity
@Table(name = "employees")
public class Employee extends BaseEntity {
    // ... existing fields ...

    /**
     * Self-referencing relationship for reporting hierarchy
     * This employee reports to this manager
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id")
    private Employee manager;

    /**
     * Subordinates - inverse relationship
     */
    @OneToMany(mappedBy = "manager")
    private Set<Employee> subordinates;
}
```

### 5.2 Leave Request Enhancement

```sql
-- Enhanced leave_requests table
CREATE TABLE IF NOT EXISTS leave_requests (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    employee_id CHAR(36) NOT NULL,
    leave_type_id CHAR(36) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days INT NOT NULL,
    reason VARCHAR(500) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    urgent BOOLEAN DEFAULT FALSE,
    
    -- Approval tracking
    current_approval_level INT DEFAULT 1,
    max_approval_level INT DEFAULT 1,
    approved_by CHAR(36) NULL,
    approved_date DATE NULL,
    rejection_reason VARCHAR(500) NULL,
    flag_reason VARCHAR(500) NULL,
    applicant_response VARCHAR(500) NULL,
    
    -- Balance tracking
    deduction_days DECIMAL(5,2) DEFAULT 0,
    leave_balance_before DECIMAL(5,2) DEFAULT 0,
    leave_balance_after DECIMAL(5,2) DEFAULT 0,
    
    -- Workflow
    workflow_type VARCHAR(20) DEFAULT 'STANDARD',  -- STANDARD, URGENT, EXTENDED
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME NULL,
    
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE RESTRICT,
    
    INDEX idx_leave_tenant (tenant_id),
    INDEX idx_leave_employee (employee_id),
    INDEX idx_leave_status (status),
    INDEX idx_leave_dates (start_date, end_date),
    INDEX idx_leave_current_level (current_approval_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 5.3 Leave Approval Tracking

```sql
-- Multi-level approval tracking
CREATE TABLE IF NOT EXISTS leave_approvals (
    id CHAR(36) PRIMARY KEY,
    leave_request_id CHAR(36) NOT NULL,
    approver_id CHAR(36) NOT NULL,
    level INT NOT NULL DEFAULT 1,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    comments VARCHAR(500) NULL,
    action_date DATETIME NULL,
    
    FOREIGN KEY (leave_request_id) REFERENCES leave_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE RESTRICT,
    
    INDEX idx_approval_request (leave_request_id),
    INDEX idx_approval_approver (approver_id),
    INDEX idx_approval_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 5.4 Leave Balance Tracking

```sql
-- Employee leave balances
CREATE TABLE IF NOT EXISTS leave_balances (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    employee_id CHAR(36) NOT NULL,
    leave_type_id CHAR(36) NOT NULL,
    year INT NOT NULL,
    allocated_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    used_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    pending_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    remaining_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE RESTRICT,
    
    UNIQUE KEY uk_employee_leave_year (employee_id, leave_type_id, year),
    INDEX idx_balance_employee (employee_id),
    INDEX idx_balance_year (year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 6. Workflow State Machine

### 6.1 Complete State Diagram

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Start
    
    DRAFT --> PENDING: Submit
    PENDING --> FLAGGED: Request Info
    FLAGGED --> PENDING: Provide Info
    
    PENDING --> APPROVED_L1: Manager Approves
    APPROVED_L1 --> APPROVED: Final Level
    
    PENDING --> REJECTED_L1: Manager Rejects
    APPROVED_L1 --> REJECTED: Higher Level Rejects
    
    PENDING --> CANCELLED: Applicant Cancels
    FLAGGED --> CANCELLED: Applicant Cancels
    APPROVED_L1 --> CANCELLED: Cancel (before start)
    APPROVED --> CANCELLED: Cancel (before start)
    
    APPROVED --> [*]: Complete
    
    REJECTED --> [*]: End
    CANCELLED --> [*]: End
```

### 6.2 Approval Flow Sequence

```mermaid
sequenceDiagram
    participant Emp as Employee
    participant API as Leave API
    participant DB as Database
    participant Notif as Notification Service
    participant Mgr as Manager
    participant HR as HR Manager
    
    Note over Emp,API: SUBMIT PHASE
    Emp->>API: Submit Leave Request
    API->>DB: Validate: Balance, Overlap, Holidays
    DB-->>API: Validation OK
    API->>DB: Create Leave Request (PENDING)
    API->>DB: Determine Approval Levels
    API->>Notif: Publish LeaveRequestCreatedEvent
    
    Note over Notif,Mgr: NOTIFICATION PHASE (CRITICAL)
    Notif->>DB: Find employee's manager via employee.manager_id
    Notif->>Notif: Filter: Only this manager receives notification
    Notif->>Mgr: Send notification (NOT all managers)
    
    Note over Mgr,API: APPROVAL PHASE - LEVEL 1
    Mgr->>API: Approve/Reject/Flag
    API->>DB: Update Level 1 Approval
    alt Approved
        API->>DB: Increment to Level 2 (if needed)
        API->>Notif: Notify HR (Level 2)
    else Rejected
        API->>DB: Set status REJECTED
        API->>Notif: Notify Employee
    else Flagged
        API->>DB: Set status FLAGGED
        API->>Notif: Notify Employee - Provide Info
    end
    
    alt Requires Level 2
        Note over HR,API: APPROVAL PHASE - LEVEL 2
        HR->>API: Approve/Reject
        API->>DB: Update Level 2 Approval
    end
    
    Note over API,Emp: COMPLETION
    API->>DB: Final status (APPROVED/REJECTED)
    API->>Notif: Notify Employee of Final Status
    API-->>Emp: Return Final Response
```

---

## 7. Business Rule Validation

### 7.1 Validation Rules

```java
// backend/src/main/java/com/construction/erp/leave/service/LeaveValidationService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveValidationService {

    private final LeaveBalanceRepository balanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PublicHolidayRepository holidayRepository;

    /**
     * Validate leave request before submission
     */
    public ValidationResult validateLeaveRequest(UUID tenantId, UUID employeeId, 
                                                 LeaveType leaveType, 
                                                 LocalDate startDate, 
                                                 LocalDate endDate) {
        List<String> errors = new ArrayList<>();
        
        // 1. Check leave balance
        ValidationResult balanceResult = checkLeaveBalance(
            tenantId, employeeId, leaveType, startDate, endDate);
        if (!balanceResult.isValid()) {
            errors.addAll(balanceResult.getErrors());
        }
        
        // 2. Check for overlapping requests
        ValidationResult overlapResult = checkOverlap(
            tenantId, employeeId, startDate, endDate);
        if (!overlapResult.isValid()) {
            errors.addAll(overlapResult.getErrors());
        }
        
        // 3. Check minimum advance notice
        ValidationResult advanceResult = checkAdvanceNotice(
            leaveType, startDate);
        if (!advanceResult.isValid()) {
            errors.addAll(advanceResult.getErrors());
        }
        
        // 4. Check weekend/holiday exclusion
        ValidationResult workingDaysResult = calculateWorkingDays(
            tenantId, startDate, endDate);
        
        return ValidationResult.builder()
            .valid(errors.isEmpty())
            .errors(errors)
            .workingDays(workingDaysResult.getWorkingDays())
            .build();
    }

    /**
     * CRITICAL: Check for overlapping leave requests
     * Prevent employee from having multiple approved leaves for same dates
     */
    private ValidationResult checkOverlap(UUID tenantId, UUID employeeId, 
                                          LocalDate startDate, LocalDate endDate) {
        List<LeaveRequest> overlapping = leaveRequestRepository
            .findOverlappingApprovedLeaves(tenantId, employeeId, startDate, endDate);
        
        if (!overlapping.isEmpty()) {
            return ValidationResult.builder()
                .valid(false)
                .errors(List.of("You already have an approved leave for some of these dates"))
                .build();
        }
        
        return ValidationResult.valid();
    }

    /**
     * Calculate working days (exclude weekends and public holidays)
     */
    private ValidationResult calculateWorkingDays(UUID tenantId, 
                                                  LocalDate startDate, 
                                                  LocalDate endDate) {
        List<LocalDate> holidays = holidayRepository
            .findByTenantIdAndDateBetween(tenantId, startDate, endDate)
            .stream()
            .map(PublicHoliday::getDate)
            .collect(Collectors.toList());
        
        int workingDays = 0;
        LocalDate current = startDate;
        
        while (!current.isAfter(endDate)) {
            DayOfWeek day = current.getDayOfWeek();
            boolean isWeekend = (day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY);
            boolean isHoliday = holidays.contains(current);
            
            if (!isWeekend && !isHoliday) {
                workingDays++;
            }
            current = current.plusDays(1);
        }
        
        return ValidationResult.builder()
            .valid(true)
            .workingDays(workingDays)
            .build();
    }

    /**
     * Check leave balance availability
     */
    private ValidationResult checkLeaveBalance(UUID tenantId, UUID employeeId,
                                                LeaveType leaveType,
                                                LocalDate startDate, LocalDate endDate) {
        int year = startDate.getYear();
        Optional<LeaveBalance> balance = balanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndYear(employeeId, leaveType.getId(), year);
        
        if (balance.isEmpty()) {
            return ValidationResult.builder()
                .valid(false)
                .errors(List.of("No leave balance configured for this leave type"))
                .build();
        }
        
        LeaveBalance bal = balance.get();
        BigDecimal requestedDays = BigDecimal.valueOf(
            ChronoUnit.DAYS.between(startDate, endDate) + 1);
        
        BigDecimal available = bal.getRemainingDays();
        
        if (requestedDays.compareTo(available) > 0) {
            return ValidationResult.builder()
                .valid(false)
                .errors(List.of(
                    String.format("Insufficient leave balance. Available: %s, Requested: %s", 
                        available, requestedDays)))
                .build();
        }
        
        return ValidationResult.valid();
    }
}
```

---

## 8. API Endpoints

### 8.1 Leave Request Endpoints

| Endpoint | Method | Description | Permission |
|----------|--------|-------------|------------|
| `/api/v1/leave-requests` | POST | Submit new leave request | LEAVE_CREATE |
| `/api/v1/leave-requests` | GET | List leave requests (filtered) | LEAVE_READ |
| `/api/v1/leave-requests/{id}` | GET | Get leave request details | LEAVE_READ |
| `/api/v1/leave-requests/{id}` | PUT | Update own request (if pending) | LEAVE_UPDATE |
| `/api/v1/leave-requests/{id}/cancel` | POST | Cancel own request | LEAVE_DELETE |
| `/api/v1/leave-requests/{id}/respond` | POST | Respond to flagged request | LEAVE_CREATE |
| `/api/v1/leave-requests/{id}/approve` | POST | Approve request | LEAVE_APPROVE |
| `/api/v1/leave-requests/{id}/reject` | POST | Reject request | LEAVE_REJECT |
| `/api/v1/leave-requests/{id}/flag` | POST | Request more information | LEAVE_APPROVE |
| `/api/v1/leave-requests/{id}/forward` | POST | Forward to higher approver | LEAVE_APPROVE |

### 8.2 Leave Balance Endpoints

| Endpoint | Method | Description | Permission |
|----------|--------|-------------|------------|
| `/api/v1/leave-balances` | GET | Get own leave balances | LEAVE_READ |
| `/api/v1/leave-balances/employee/{id}` | GET | Get employee's balances | LEAVE_VIEW_ALL |
| `/api/v1/leave-balances/adjust` | POST | Adjust leave balance | LEAVE_CONFIGURE |

### 8.3 Leave Type Configuration Endpoints

| Endpoint | Method | Description | Permission |
|----------|--------|-------------|------------|
| `/api/v1/leave-types` | GET | List leave types | LEAVE_READ |
| `/api/v1/leave-types` | POST | Create leave type | LEAVE_CONFIGURE |
| `/api/v1/leave-types/{id}` | PUT | Update leave type | LEAVE_CONFIGURE |

### 8.4 API Request/Response Examples

#### Submit Leave Request

```
POST /api/v1/leave-requests
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
    "leaveTypeId": "uuid",
    "startDate": "2024-03-15",
    "endDate": "2024-03-17",
    "reason": "Family vacation",
    "urgent": false
}

Response: 201 Created
{
    "id": "uuid",
    "employeeId": "uuid",
    "leaveType": "ANNUAL_LEAVE",
    "startDate": "2024-03-15",
    "endDate": "2024-03-17",
    "days": 3,
    "status": "PENDING",
    "currentApprovalLevel": 1,
    "maxApprovalLevel": 2,
    "urgent": false,
    "createdAt": "2024-03-01T10:00:00Z"
}
```

#### Approve Leave Request

```
POST /api/v1/leave-requests/{id}/approve
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
    "comments": "Approved - project coverage arranged"
}

Response: 200 OK
{
    "id": "uuid",
    "status": "APPROVED",
    "currentApprovalLevel": 2,
    "maxApprovalLevel": 2,
    "approvals": [
        {
            "level": 1,
            "approverId": "uuid",
            "status": "APPROVED",
            "comments": "Approved",
            "actionDate": "2024-03-01T11:00:00Z"
        },
        {
            "level": 2,
            "approverId": "uuid",
            "status": "APPROVED",
            "comments": "Approved - project coverage arranged",
            "actionDate": "2024-03-01T14:00:00Z"
        }
    ]
}
```

#### Flag Leave Request

```
POST /api/v1/leave-requests/{id}/flag
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
    "reason": "Please provide medical certificate for sick leave exceeding 2 days"
}

Response: 200 OK
{
    "id": "uuid",
    "status": "FLAGGED",
    "flagReason": "Please provide medical certificate for sick leave exceeding 2 days"
}
```

#### Respond to Flagged Request

```
POST /api/v1/leave-requests/{id}/respond
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
    "response": "Attached medical certificate.pdf"
}

Response: 200 OK
{
    "id": "uuid",
    "status": "PENDING",
    "applicantResponse": "Attached medical certificate.pdf"
}
```

---

## 9. Integration with Notification System

### 9.1 Critical: Relationship-Based Notification

The **MOST CRITICAL** requirement is that ONLY the employee's assigned manager receives the notification, NOT all managers.

```java
// backend/src/main/java/com/construction/erp/leave/event/LeaveRequestEventHandler.java

@Component
@RequiredArgsConstructor
@Slf4j
public class LeaveRequestEventHandler {

    private final AdvancedNotificationService notificationService;
    private final RecipientResolutionService recipientService;

    @Async
    @EventListener
    public void handleLeaveRequestCreated(LeaveRequestCreatedEvent event) {
        log.info("Handling leave request created event: {}", event.getEventId());
        
        // CRITICAL: Get ONLY the employee's direct manager
        // This uses employee.manager_id relationship, NOT role-based
        List<UUID> managers = recipientService.resolveByManager(
            event.getTenantId(), 
            event.getEmployeeId()
        );
        
        // If no manager found, fallback to HR
        if (managers.isEmpty()) {
            log.warn("No manager found for employee: {}, falling back to HR", 
                event.getEmployeeId());
            managers = recipientService.resolveByRole(
                event.getTenantId(), 
                UserRole.HR_MANAGER
            );
        }
        
        // Additional: For urgent or long leave, also notify HR
        if (event.isUrgent() || event.getDays() > 7) {
            List<UUID> hrManagers = recipientService.resolveByRole(
                event.getTenantId(), 
                UserRole.HR_MANAGER
            );
            managers.addAll(hrManagers);
        }
        
        // Remove duplicates
        managers = managers.stream().distinct().toList();
        
        String title = "New Leave Request" + (event.isUrgent() ? " [URGENT]" : "");
        String message = String.format(
            "%s %s submitted leave request for %d days (%s to %s)",
            event.getEmployeeFirstName(),
            event.getEmployeeLastName(),
            event.getDays(),
            event.getStartDate(),
            event.getEndDate()
        );
        
        notificationService.createBulkNotifications(
            event.getTenantId(),
            managers,
            title,
            message,
            NotificationType.LEAVE_REQUEST_SUBMITTED,
            event.isUrgent() ? NotificationPriority.HIGH : NotificationPriority.NORMAL,
            "/leave-requests/" + event.getLeaveRequestId(),
            "LEAVE_REQUEST",
            event.getLeaveRequestId(),
            "LEAVE"
        );
    }
}
```

### 9.2 Notification Event Mapping

| Event | Notification Type | Recipients | Priority |
|-------|-------------------|------------|----------|
| LeaveRequestCreated | LEAVE_REQUEST_SUBMITTED | Employee's Manager (via manager_id) | Normal/High (if urgent) |
| LeaveApproved | LEAVE_REQUEST_APPROVED | Employee | Normal |
| LeaveRejected | LEAVE_REQUEST_REJECTED | Employee | Normal |
| LeaveFlagged | LEAVE_REQUEST_FLAGGED | Employee | Normal |
| LeaveCancelled | LEAVE_REQUEST_CANCELLED | Approvers | Normal |
| LeaveReminder | LEAVE_REMINDER | Employee | Low |

### 9.3 Recipient Resolution Priority

```java
/**
 * CRITICAL: Priority order for recipient resolution
 * 
 * 1. DIRECT_MANAGER - Employee's assigned manager (via employee.manager_id)
 *    - This is the PRIMARY recipient for approval requests
 *    - NOT all managers - ONLY the assigned manager
 * 
 * 2. HR_MANAGER - For HR-level approvals (medium/long leave)
 * 
 * 3. ORG_ADMIN - For final approval (long/urgent leave)
 * 
 * This ensures the correct person is notified based on:
 * - Organizational hierarchy (manager relationship)
 * - Leave duration/type (approval levels)
 * - Urgency (additional recipients)
 */
```

---

## 10. Approval Logic Implementation

### 10.1 Approval Service

```java
// backend/src/main/java/com/construction/erp/leave/service/LeaveApprovalService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveApprovalService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveApprovalRepository approvalRepository;
    private final LeaveBalanceRepository balanceRepository;
    private final EventPublisher eventPublisher;
    private final RecipientResolutionService recipientService;

    /**
     * Approve leave request at current level
     */
    @Transactional
    public LeaveRequest approve(UUID leaveId, UUID approverId, String comments) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new ResourceNotFoundException("Leave not found"));
        
        // Verify approver has permission
        if (!canApprove(approverId, leave)) {
            throw new UnauthorizedException("Not authorized to approve this request");
        }
        
        // Verify current status
        if (leave.getStatus() != RequestStatus.PENDING) {
            throw new BusinessException("Can only approve pending requests");
        }
        
        // Create approval record
        LeaveApproval approval = LeaveApproval.builder()
            .leaveRequestId(leaveId)
            .approverId(approverId)
            .level(leave.getCurrentApprovalLevel())
            .status(ApprovalStatus.APPROVED)
            .comments(comments)
            .actionDate(LocalDateTime.now())
            .build();
        approvalRepository.save(approval);
        
        // Check if more approval levels needed
        if (leave.getCurrentApprovalLevel() < leave.getMaxApprovalLevel()) {
            // Move to next level
            leave.setCurrentApprovalLevel(leave.getCurrentApprovalLevel() + 1);
            leaveRequestRepository.save(leave);
            
            // Notify next level approver
            notifyNextLevelApprovers(leave);
        } else {
            // Final approval - update balance and complete
            leave.setStatus(RequestStatus.APPROVED);
            leave.setApprovedBy(approverId);
            leave.setApprovedDate(LocalDate.now());
            leaveRequestRepository.save(leave);
            
            // Update leave balance
            updateLeaveBalance(leave);
            
            // Publish final approval event
            eventPublisher.publishAsync(new LeaveRequestApprovedEvent(
                leave.getTenantId(),
                leave.getEmployee().getId(),
                leave.getId(),
                approverId
            ));
        }
        
        return leave;
    }

    /**
     * Reject leave request
     */
    @Transactional
    public LeaveRequest reject(UUID leaveId, UUID approverId, String reason) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new ResourceNotFoundException("Leave not found"));
        
        if (!canApprove(approverId, leave)) {
            throw new UnauthorizedException("Not authorized to reject this request");
        }
        
        // Create rejection record
        LeaveApproval approval = LeaveApproval.builder()
            .leaveRequestId(leaveId)
            .approverId(approverId)
            .level(leave.getCurrentApprovalLevel())
            .status(ApprovalStatus.REJECTED)
            .comments(reason)
            .actionDate(LocalDateTime.now())
            .build();
        approvalRepository.save(approval);
        
        // Update leave request
        leave.setStatus(RequestStatus.REJECTED);
        leave.setApprovedBy(approverId);
        leave.setApprovedDate(LocalDate.now());
        leave.setRejectionReason(reason);
        leaveRequestRepository.save(leave);
        
        // Publish rejection event
        eventPublisher.publishAsync(new LeaveRequestRejectedEvent(
            leave.getTenantId(),
            leave.getEmployee().getId(),
            leave.getId(),
            approverId,
            reason
        ));
        
        return leave;
    }

    /**
     * Flag request for more information
     */
    @Transactional
    public LeaveRequest flag(UUID leaveId, UUID approverId, String reason) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new ResourceNotFoundException("Leave not found"));
        
        leave.setStatus(RequestStatus.FLAGGED);
        leave.setFlagReason(reason);
        leaveRequestRepository.save(leave);
        
        // Notify employee to provide more info
        eventPublisher.publishAsync(new LeaveRequestFlaggedEvent(
            leave.getTenantId(),
            leave.getEmployee().getId(),
            leave.getId(),
            reason
        ));
        
        return leave;
    }

    /**
     * Forward to higher approver
     */
    @Transactional
    public LeaveRequest forward(UUID leaveId, UUID currentApproverId, UUID targetApproverId) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new ResourceNotFoundException("Leave not found"));
        
        // Verify current approver has approved at current level
        LeaveApproval currentApproval = approvalRepository
            .findByLeaveRequestIdAndApproverIdAndLevel(leaveId, currentApproverId, 
                leave.getCurrentApprovalLevel())
            .orElseThrow(() -> new BusinessException("You haven't approved at this level"));
        
        // Move to next level (bypass automatic escalation)
        leave.setCurrentApprovalLevel(leave.getCurrentApprovalLevel() + 1);
        leaveRequestRepository.save(leave);
        
        // Notify target approver
        notificationService.createNotification(
            targetApproverId,
            "Leave Request Forwarded",
            "A leave request has been forwarded to you for approval",
            NotificationType.LEAVE_REQUEST_SUBMITTED,
            "/leave-requests/" + leaveId
        );
        
        return leave;
    }

    /**
     * Check if user can approve this request
     * 
     * CRITICAL: Only the employee's direct manager can approve at Level 1
     * NOT all managers - must match employee.manager_id
     */
    private boolean canApprove(UUID approverId, LeaveRequest leave) {
        Employee employee = leave.getEmployee();
        
        // Get current level required role
        int currentLevel = leave.getCurrentApprovalLevel();
        
        return switch (currentLevel) {
            case 1 -> {
                // Level 1: Must be the employee's direct manager
                // Use employee.manager relationship, not role
                yield employee.getManager() != null && 
                    employee.getManager().getUserId() != null &&
                    employee.getManager().getUserId().equals(approverId);
            }
            case 2 -> {
                // Level 2: HR Manager or Admin
                User approver = userRepository.findById(approverId).orElse(null);
                yield approver != null && 
                    (approver.getRole() == UserRole.HR_MANAGER || 
                     approver.getRole() == UserRole.ORG_ADMIN);
            }
            case 3 -> {
                // Level 3: Org Admin only
                User approver = userRepository.findById(approverId).orElse(null);
                yield approver != null && approver.getRole() == UserRole.ORG_ADMIN;
            }
            default -> false;
        };
    }
}
```

---

## 11. Leave Balance Management

### 11.1 Balance Calculation

```java
// backend/src/main/java/com/construction/erp/leave/service/LeaveBalanceService.java

@Service
@RequiredArgsConstructor
public class LeaveBalanceService {

    private final LeaveBalanceRepository balanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    /**
     * Get leave balance for employee
     */
    public LeaveBalanceResponse getBalance(UUID employeeId, UUID leaveTypeId, int year) {
        LeaveBalance balance = balanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndYear(employeeId, leaveTypeId, year)
            .orElse(LeaveBalance.builder()
                .allocatedDays(BigDecimal.ZERO)
                .usedDays(BigDecimal.ZERO)
                .pendingDays(BigDecimal.ZERO)
                .remainingDays(BigDecimal.ZERO)
                .build());
        
        return LeaveBalanceResponse.builder()
            .leaveTypeId(leaveTypeId)
            .year(year)
            .allocated(balance.getAllocatedDays())
            .used(balance.getUsedDays())
            .pending(balance.getPendingDays())
            .remaining(balance.getRemainingDays())
            .build();
    }

    /**
     * Update balance after approval
     */
    @Transactional
    public void updateBalanceOnApproval(LeaveRequest leave) {
        int year = leave.getStartDate().getYear();
        
        LeaveBalance balance = balanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndYear(
                leave.getEmployee().getId(), 
                leave.getLeaveType().getId(), 
                year)
            .orElseThrow(() -> new BusinessException("No leave balance found"));
        
        // Update used days
        BigDecimal newUsed = balance.getUsedDays().add(BigDecimal.valueOf(leave.getDays()));
        balance.setUsedDays(newUsed);
        
        // Recalculate remaining
        BigDecimal remaining = balance.getAllocatedDays()
            .subtract(balance.getUsedDays())
            .subtract(balance.getPendingDays());
        balance.setRemainingDays(remaining);
        
        balanceRepository.save(balance);
        
        // Update leave request with balance info
        leave.setDeductionDays(BigDecimal.valueOf(leave.getDays()));
        leave.setLeaveBalanceBefore(balance.getRemainingDays().add(BigDecimal.valueOf(leave.getDays())));
        leave.setLeaveBalanceAfter(remaining);
        leaveRequestRepository.save(leave);
    }

    /**
     * Allocate annual leave balance
     */
    @Transactional
    public void allocateAnnualBalance(UUID tenantId, int year) {
        List<Employee> employees = employeeRepository
            .findByTenantIdAndStatus(tenantId, EmployeeStatus.ACTIVE);
        
        LeaveType annualLeave = leaveTypeRepository
            .findByCodeAndTenantId("ANNUAL", tenantId)
            .orElseThrow(() -> new BusinessException("Annual leave type not configured"));
        
        BigDecimal defaultAllocation = BigDecimal.valueOf(
            annualLeave.getMaxDaysPerYear() != null ? 
                annualLeave.getMaxDaysPerYear() : 14);
        
        for (Employee employee : employees) {
            // Check if balance already exists
            Optional<LeaveBalance> existing = balanceRepository
                .findByEmployeeIdAndLeaveTypeIdAndYear(
                    employee.getId(), annualLeave.getId(), year);
            
            if (existing.isEmpty()) {
                // Create new balance
                LeaveBalance balance = LeaveBalance.builder()
                    .tenantId(tenantId)
                    .employeeId(employee.getId())
                    .leaveTypeId(annualLeave.getId())
                    .year(year)
                    .allocatedDays(defaultAllocation)
                    .usedDays(BigDecimal.ZERO)
                    .pendingDays(BigDecimal.ZERO)
                    .remainingDays(defaultAllocation)
                    .build();
                balanceRepository.save(balance);
            }
        }
    }
}
```

---

## 12. Leave Calendar & Team View

### 12.1 Team Leave Calendar

```java
@RestController
@RequestMapping("/api/v1/leave-calendar")
@RequiredArgsConstructor
public class LeaveCalendarController {

    private final LeaveRequestRepository leaveRequestRepository;

    /**
     * Get team leave calendar
     */
    @GetMapping("/team")
    @PreAuthorize("hasPermission('LEAVE_VIEW_TEAM')")
    public ResponseEntity<List<LeaveCalendarResponse>> getTeamCalendar(
            @RequestParam UUID managerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        // Get all subordinates of the manager
        List<Employee> subordinates = employeeRepository
            .findByManagerIdAndStatus(managerId, EmployeeStatus.ACTIVE);
        
        List<UUID> subordinateIds = subordinates.stream()
            .map(Employee::getId)
            .collect(Collectors.toList());
        
        // Get approved leaves for the period
        List<LeaveRequest> leaves = leaveRequestRepository
            .findApprovedLeavesForEmployeesInPeriod(
                subordinateIds, startDate, endDate);
        
        List<LeaveCalendarResponse> response = leaves.stream()
            .map(leave -> LeaveCalendarResponse.builder()
                .employeeId(leave.getEmployee().getId())
                .employeeName(leave.getEmployee().getFullName())
                .startDate(leave.getStartDate())
                .endDate(leave.getEndDate())
                .days(leave.getDays())
                .leaveType(leave.getLeaveType())
                .status(leave.getStatus())
                .build())
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get department leave summary
     */
    @GetMapping("/department-summary")
    @PreAuthorize("hasPermission('LEAVE_VIEW_ALL')")
    public ResponseEntity<DepartmentLeaveSummary> getDepartmentSummary(
            @RequestParam String department,
            @RequestParam int year,
            @RequestParam int month) {
        
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        
        List<LeaveRequest> leaves = leaveRequestRepository
            .findByDepartmentAndPeriod(department, startDate, endDate);
        
        // Calculate summary
        int totalDays = leaves.stream().mapToInt(LeaveRequest::getDays).sum();
        long approvedCount = leaves.stream()
            .filter(l -> l.getStatus() == RequestStatus.APPROVED).count();
        long pendingCount = leaves.stream()
            .filter(l -> l.getStatus() == RequestStatus.PENDING).count();
        
        return ResponseEntity.ok(DepartmentLeaveSummary.builder()
            .department(department)
            .year(year)
            .month(month)
            .totalRequests(leaves.size())
            .approvedRequests(approvedCount)
            .pendingRequests(pendingCount)
            .totalDaysApproved(totalDays)
            .build());
    }
}
```

---

## 13. Implementation Checklist

### Phase 1: Foundation (Week 1)
- [ ] Add `manager_id` to Employee entity and database
- [ ] Update EmployeeRepository with manager queries
- [ ] Enhance LeaveRequest entity with approval levels
- [ ] Create LeaveApproval entity for tracking
- [ ] Create LeaveBalance entity for tracking

### Phase 2: Approval Workflow (Week 2)
- [ ] Implement LeaveApprovalService with approval logic
- [ ] Implement canApprove() with manager relationship check
- [ ] Add multi-level approval determination logic
- [ ] Create approval endpoints (approve, reject, flag, forward)

### Phase 3: Business Rules (Week 3)
- [ ] Implement LeaveValidationService
- [ ] Add overlap detection
- [ ] Add leave balance validation
- [ ] Add working days calculation (exclude weekends/holidays)
- [ ] Add advance notice validation

### Phase 4: Integration (Week 4)
- [ ] Update LeaveRequestEventHandler for notifications
- [ ] Ensure ONLY manager receives notification (not all managers)
- [ ] Add HR/Admin notification for multi-level approvals
- [ ] Add leave reminder notifications
- [ ] Test end-to-end workflow

### Phase 5: API & Reporting (Week 5)
- [ ] Implement leave calendar endpoints
- [ ] Implement team leave view
- [ ] Add department leave summary
- [ ] Add leave balance endpoints

---

## 14. Summary

### Key Design Decisions

| Decision | Rationale |
|----------|------------|
| **Manager relationship via employee.manager_id** | Ensures ONLY the assigned manager receives notifications, not all managers |
| **Multi-level approval based on duration** | Scalable approval process matching organizational hierarchy |
| **FLAGGED status for info requests** | Enables iterative feedback without full rejection |
| **Leave balance tracking** | Prevents over-allocation and provides transparency |
| **Working days calculation** | Accurate leave deduction excluding weekends/holidays |
| **Overlap detection** | Prevents conflicting leave requests |

### Critical Implementation Points

1. **Employee.manager_id is CRITICAL** - All relationship-based notifications depend on this field
2. **Only employee's direct manager gets Level 1 notifications** - Use employee.getManager().getUserId() comparison
3. **Approval levels determined at submission** - Based on leave duration and type
4. **Balance updated only on final approval** - Pending leaves track pending days separately
5. **FLAGGED requests return to PENDING** - After applicant provides requested information

### API Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/v1/leave-requests` | POST | Submit leave request |
| `/api/v1/leave-requests/{id}/approve` | POST | Approve at current level |
| `/api/v1/leave-requests/{id}/reject` | POST | Reject request |
| `/api/v1/leave-requests/{id}/flag` | POST | Request more information |
| `/api/v1/leave-requests/{id}/forward` | POST | Forward to higher approver |
| `/api/v1/leave-requests/{id}/respond` | POST | Respond to flagged request |
| `/api/v1/leave-requests/{id}/cancel` | POST | Cancel own request |
| `/api/v1/leave-balances` | GET | Get leave balances |
| `/api/v1/leave-calendar/team` | GET | Get team leave calendar |

---

## Appendix A: Entity Relationship Diagram

```mermaid
erDiagram
    EMPLOYEE ||--o{ EMPLOYEE : "reports to (manager)"
    EMPLOYEE ||--o{ LEAVE_REQUEST : "submits"
    EMPLOYEE ||--o{ LEAVE_BALANCE : "has"
    LEAVE_TYPE ||--o{ LEAVE_REQUEST : "applies to"
    LEAVE_TYPE ||--o{ LEAVE_BALANCE : "tracks"
    LEAVE_REQUEST ||--o{ LEAVE_APPROVAL : "has"
    USER ||--o{ LEAVE_APPROVAL : "performs"

    EMPLOYEE {
        uuid id PK
        uuid tenant_id FK
        uuid manager_id FK
        string firstName
        string lastName
        string email
    }

    LEAVE_REQUEST {
        uuid id PK
        uuid tenant_id FK
        uuid employee_id FK
        uuid leave_type_id FK
        date startDate
        date endDate
        int days
        string status
        int currentApprovalLevel
        int maxApprovalLevel
        bool urgent
    }

    LEAVE_APPROVAL {
        uuid id PK
        uuid leave_request_id FK
        uuid approver_id FK
        int level
        string status
        string comments
    }

    LEAVE_BALANCE {
        uuid id PK
        uuid tenant_id FK
        uuid employee_id FK
        uuid leave_type_id FK
        int year
        decimal allocatedDays
        decimal usedDays
        decimal pendingDays
        decimal remainingDays
    }

    LEAVE_TYPE {
        uuid id PK
        string name
        string code
        int maxDaysPerYear
        bool isPaid
    }
```

---

## Appendix B: Permission Requirements

| Permission | Description | Roles |
|------------|-------------|-------|
| LEAVE_CREATE | Submit leave requests | All employees |
| LEAVE_READ | View own leave requests | All employees |
| LEAVE_UPDATE | Update own pending requests | All employees |
| LEAVE_DELETE | Cancel own requests | All employees |
| LEAVE_APPROVE | Approve leave requests | Manager, HR, Admin |
| LEAVE_REJECT | Reject leave requests | Manager, HR, Admin |
| LEAVE_VIEW_TEAM | View team leave calendar | Manager, HR, Admin |
| LEAVE_VIEW_ALL | View all leave requests | HR, Admin |
| LEAVE_CONFIGURE | Configure leave types | Admin |
