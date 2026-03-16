# Comprehensive Notification System Design

## Multi-Tenant Construction ERP - Role-Aware and Relationship-Aware Notifications

### Document Overview

This document provides a comprehensive design for the notification system in the multi-tenant Construction ERP. The system supports **role-based notifications** (broadcast to all users with a specific role) and **relationship-aware notifications** (target specific individuals based on organizational hierarchy).

---

## 1. Executive Summary

### 1.1 Design Goals

| Goal | Description |
|------|-------------|
| **Role-Based Notifications** | Send notifications to ALL users with a specific role within a tenant |
| **Relationship-Aware Notifications** | Send notifications to specific individuals based on manager-subordinate relationships |
| **Event-Driven Architecture** | Trigger notifications from domain events for loose coupling |
| **Multi-Channel Delivery** | Support in-app, email, push (future), and SMS (future) notifications |
| **Delivery Tracking** | Track notification delivery status with retry logic |
| **Scalability** | Async processing with message queue support |

### 1.2 Current State Analysis

The existing codebase has:
- Basic [`NotificationService.java`](backend/src/main/java/com/construction/erp/notification/service/NotificationService.java) with role-based notifications
- [`Notification`](backend/src/main/java/com/construction/erp/notification/entity/Notification.java) entity with basic fields
- [`NotificationPreference`](backend/src/main/java/com/construction/erp/notification/entity/NotificationPreference.java) for user preferences
- WebSocket real-time notifications via [`SimpMessagingTemplate`](backend/src/main/java/com/construction/erp/notification/service/NotificationService.java:238)
- Basic [`EventPublisher`](backend/src/main/java/com/construction/erp/common/event/EventPublisher.java) for domain events

**Gaps Identified:**
- Employee entity lacks `manager_id` for hierarchical notifications
- No notification-specific event taxonomy
- No delivery tracking table
- No retry logic for failed deliveries
- No business-specific notification types (LEAVE_REQUEST, INVOICE, etc.)

---

## 2. Architecture Overview

### 2.1 High-Level Architecture

```mermaid
flowchart TB
    subgraph Triggers["Event Triggers"]
        LEAVE[Leave Request Events]
        OT[Overtime Events]
        INV[Inventory Events]
        PROJ[Project Events]
        BILL[Billing Events]
        SYS[System Events]
    end

    subgraph EventBus["Event Processing Layer"]
        EP[Event Publisher]
        EQ[Event Queue]
        EH[Event Handlers]
    end

    subgraph RecipientResolution["Recipient Resolution"]
        RR[Role Resolver]
        RH[Hierarchy Resolver]
        RP[Recipient Policy]
    end

    subgraph Delivery["Delivery Layer"]
        WS[WebSocket Service]
        EMAIL[Email Service]
        PUSH[Push Service]
        SMS[SMS Service]
    end

    subgraph Tracking["Delivery Tracking"]
        ND[Notification Delivery Table]
        RL[Retry Logic]
        F[Failure Handler]
    end

    Triggers --> EP
    EP --> EQ
    EQ --> EH
    EH --> RR
    EH --> RH
    RR --> RP
    RH --> RP
    RP --> WS
    RP --> EMAIL
    RP --> PUSH
    RP --> SMS
    WS --> ND
    EMAIL --> ND
    PUSH --> ND
    SMS --> ND
    ND --> RL
    RL --> F
```

### 2.2 Notification Flow

```mermaid
sequenceDiagram
    participant Svc as Service Layer
    participant Evt as Event Publisher
    participant Hdlr as Event Handler
    participant RR as Recipient Resolver
    participant Notif as Notification Service
    participant WS as WebSocket
    participant Email as Email Service
    participant DB as Database

    Svc->>Evt: Publish Domain Event
    Evt->>Evt: Queue for Async Processing
    Evt->>Hdlr: Dispatch Event
    
    rect rgb(240, 248, 255)
        Note over Hdlr: Recipient Resolution Phase
    end
    
    Hdlr->>RR: Determine Recipients
    
    alt Role-Based Notification
        RR->>RR: Find all users by role
    else Relationship-Based Notification
        RR->>RR: Find direct manager from employee.managerId
    end
    
    Hdlr->>Notif: Create notifications
    Notif->>DB: Save to notifications table
    
    rect rgb(255, 248, 240)
        Note over Notif: Delivery Phase
    end
    
    par WebSocket
        Notif->>WS: Real-time push
    and Email
        Notif->>Email: Send email (async)
    end
    
    Notif->>DB: Update delivery status
```

---

## 3. Event Taxonomy

### 3.1 Event Classification

All notification events extend the base [`DomainEvent`](backend/src/main/java/com/construction/erp/common/event/DomainEvent.java) class and are categorized by domain.

### 3.2 Leave Management Events

```java
// backend/src/main/java/com/construction/erp/notification/event/LeaveEvents.java

/**
 * Events for leave request notifications
 */
public class LeaveRequestCreatedEvent extends DomainEvent {
    private UUID employeeId;
    private UUID leaveRequestId;
    private String leaveType;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean urgent;
    
    // Constructor and getters
}

public class LeaveRequestApprovedEvent extends DomainEvent {
    private UUID employeeId;
    private UUID leaveRequestId;
    private UUID approverId;
    private LocalDate approvedDate;
}

public class LeaveRequestRejectedEvent extends DomainEvent {
    private UUID employeeId;
    private UUID leaveRequestId;
    private UUID approverId;
    private String rejectionReason;
}

public class LeaveRequestCancelledEvent extends DomainEvent {
    private UUID employeeId;
    private UUID leaveRequestId;
}
```

### 3.3 Overtime Management Events

```java
// backend/src/main/java/com/construction/erp/notification/event/OvertimeEvents.java

public class OvertimeRequestCreatedEvent extends DomainEvent {
    private UUID employeeId;
    private UUID overtimeRequestId;
    private Double hours;
    private LocalDate requestDate;
    private boolean urgent;
}

public class OvertimeRequestApprovedEvent extends DomainEvent {
    private UUID employeeId;
    private UUID overtimeRequestId;
    private UUID approverId;
}

public class OvertimeRequestRejectedEvent extends DomainEvent {
    private UUID employeeId;
    private UUID overtimeRequestId;
    private UUID approverId;
    private String reason;
}
```

### 3.4 Inventory Events

```java
// backend/src/main/java/com/construction/erp/notification/event/InventoryEvents.java

public class LowStockAlertEvent extends DomainEvent {
    private UUID inventoryId;
    private String itemName;
    private String category;
    private BigDecimal currentQuantity;
    private BigDecimal minStockLevel;
    private UUID projectId;
}

public class InventoryClaimCreatedEvent extends DomainEvent {
    private UUID claimId;
    private UUID requesterId;
    private UUID projectId;
    private String items;
}

public class InventoryClaimApprovedEvent extends DomainEvent {
    private UUID claimId;
    private UUID requesterId;
    private UUID approverId;
}

public class InventoryClaimRejectedEvent extends DomainEvent {
    private UUID claimId;
    private UUID requesterId;
    private UUID approverId;
    private String reason;
}
```

### 3.5 Project Events

```java
// backend/src/main/java/com/construction/erp/notification/event/ProjectEvents.java

public class ProjectStatusChangedEvent extends DomainEvent {
    private UUID projectId;
    private String projectName;
    private String oldStatus;
    private String newStatus;
    private UUID updatedBy;
}

public class ProjectMilestoneReachedEvent extends DomainEvent {
    private UUID projectId;
    private String milestoneName;
    private LocalDate completedDate;
}

public class ProjectBudgetExceededEvent extends DomainEvent {
    private UUID projectId;
    private BigDecimal budgetAmount;
    private BigDecimal actualSpend;
    private BigDecimal percentageOver;
}

public class ProjectWorkerAssignedEvent extends DomainEvent {
    private UUID projectId;
    private UUID workerId;
    private UUID assignedBy;
}
```

### 3.6 Billing Events

```java
// backend/src/main/java/com/construction/erp/notification/event/BillingEvents.java

public class InvoiceCreatedEvent extends DomainEvent {
    private UUID invoiceId;
    private String invoiceNumber;
    private BigDecimal amount;
    private UUID clientId;
    private LocalDate dueDate;
}

public class InvoicePaidEvent extends DomainEvent {
    private UUID invoiceId;
    private String invoiceNumber;
    private BigDecimal amountPaid;
    private UUID paidBy;
}

public class InvoiceOverdueEvent extends DomainEvent {
    private UUID invoiceId;
    private String invoiceNumber;
    private BigDecimal amountDue;
    private int daysOverdue;
}

public class PaymentReceivedEvent extends DomainEvent {
    private UUID paymentId;
    private UUID invoiceId;
    private BigDecimal amount;
    private UUID clientId;
}
```

### 3.7 System Events

```java
// backend/src/main/java/com/construction/erp/notification/event/SystemEvents.java

public class SystemAnnouncementEvent extends DomainEvent {
    private String title;
    private String message;
    private NotificationPriority priority;
    private List<UUID> targetRoleIds; // null = all users
}

public class ApprovalReminderEvent extends DomainEvent {
    private UUID requestId;
    private String requestType;
    private UUID pendingApproverId;
    private LocalDate submittedDate;
    private int daysPending;
}
```

### 3.8 Event Summary Table

| Event Class | Category | Notification Type | Primary Recipients |
|-------------|----------|-------------------|-------------------|
| `LeaveRequestCreatedEvent` | LEAVE | APPROVAL_REQUIRED | Employee's Manager |
| `LeaveRequestApprovedEvent` | LEAVE | APPROVAL_RESULT | Employee |
| `LeaveRequestRejectedEvent` | LEAVE | APPROVAL_RESULT | Employee |
| `OvertimeRequestCreatedEvent` | OVERTIME | APPROVAL_REQUIRED | Employee's Manager |
| `OvertimeRequestApprovedEvent` | OVERTIME | APPROVAL_RESULT | Employee |
| `LowStockAlertEvent` | INVENTORY | ALERT | Site Supervisor, Project Manager |
| `InventoryClaimCreatedEvent` | INVENTORY | APPROVAL_REQUIRED | Inventory Manager |
| `InvoiceCreatedEvent` | BILLING | INFO | Client, Accountant |
| `InvoiceOverdueEvent` | BILLING | ALERT | Accountant, Project Manager |
| `ProjectStatusChangedEvent` | PROJECT | UPDATE | All project stakeholders |
| `ProjectBudgetExceededEvent` | PROJECT | ALERT | Project Manager, Admin |
| `SystemAnnouncementEvent` | SYSTEM | ANNOUNCEMENT | All users or specific roles |

---

## 4. Recipient Resolution Strategy

### 4.1 Resolution Types

The system supports three recipient resolution strategies:

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **ROLE_BASED** | Find all users with a specific role | "Notify all Accountants" |
| **RELATIONSHIP_BASED** | Find specific individual based on hierarchy | "Notify worker's manager" |
| **COMBINED** | Apply both strategies | "Notify manager AND HR" |

### 4.2 Role-Based Resolution

```java
// backend/src/main/java/com/construction/erp/notification/service/RecipientResolutionService.java

@Service
@RequiredArgsConstructor
public class RecipientResolutionService {

    private final UserRepository userRepository;

    /**
     * Find all users with a specific role in a tenant
     * Example: Notify all "Accountant" users
     */
    public List<UUID> resolveByRole(UUID tenantId, UserRole role) {
        log.info("Resolving recipients by role: {} in tenant {}", role, tenantId);
        
        List<User> users = userRepository.findByTenantIdAndRoleAndIsDeletedFalse(tenantId, role);
        
        return users.stream()
            .map(User::getId)
            .collect(Collectors.toList());
    }

    /**
     * Find all users with any of the specified roles
     */
    public List<UUID> resolveByRoles(UUID tenantId, List<UserRole> roles) {
        List<UUID> recipients = new ArrayList<>();
        
        for (UserRole role : roles) {
            recipients.addAll(resolveByRole(tenantId, role));
        }
        
        // Remove duplicates
        return recipients.stream().distinct().collect(Collectors.toList());
    }

    /**
     * Notify all users in a tenant (broadcast)
     */
    public List<UUID> resolveAllUsers(UUID tenantId) {
        return userRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
            .map(User::getId)
            .collect(Collectors.toList());
    }
}
```

### 4.3 Relationship-Based Resolution

**Critical**: The Employee entity needs a `managerId` field for hierarchical notifications. This is currently missing.

```java
// Add to Employee entity - MIGRATION REQUIRED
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

```java
// backend/src/main/java/com/construction/erp/notification/service/RecipientResolutionService.java

@Service
public class RecipientResolutionService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    /**
     * Find the direct manager of an employee
     * Used for: Leave requests, Overtime requests
     * 
     * KEY: This notifies ONLY the assigned manager, NOT all managers
     */
    public List<UUID> resolveByManager(UUID tenantId, UUID employeeId) {
        log.info("Resolving manager for employee: {} in tenant {}", employeeId, tenantId);
        
        Optional<Employee> employee = employeeRepository.findByIdAndTenantId(employeeId, tenantId);
        
        if (employee.isEmpty()) {
            log.warn("Employee not found: {}", employeeId);
            return Collections.emptyList();
        }
        
        Employee manager = employee.get().getManager();
        
        if (manager == null) {
            log.warn("No manager assigned for employee: {}", employeeId);
            return Collections.emptyList();
        }
        
        // Get the user ID linked to the manager employee
        if (manager.getUserId() != null) {
            return List.of(manager.getUserId());
        }
        
        // Fallback: Find user by email
        return userRepository.findByEmailAndTenantId(manager.getEmail(), tenantId)
            .map(u -> List.of(u.getId()))
            .orElse(Collections.emptyList());
    }

    /**
     * Get all managers up the hierarchy chain
     * Used for multi-level approval workflows
     */
    public List<UUID> resolveHierarchyChain(UUID tenantId, UUID employeeId, int maxLevels) {
        List<UUID> managers = new ArrayList<>();
        
        Optional<Employee> current = employeeRepository.findByIdAndTenantId(employeeId, tenantId);
        
        if (current.isEmpty()) {
            return Collections.emptyList();
        }
        
        int level = 0;
        Employee emp = current.get();
        
        while (emp.getManagerId() != null && level < maxLevels) {
            Optional<Employee> manager = employeeRepository.findById(emp.getManagerId());
            
            if (manager.isEmpty()) {
                break;
            }
            
            emp = manager.get();
            
            if (emp.getUserId() != null) {
                managers.add(emp.getUserId());
            }
            
            level++;
        }
        
        return managers;
    }

    /**
     * Get all subordinates of a manager
     * Used for team-wide notifications
     */
    public List<UUID> resolveSubordinates(UUID tenantId, UUID managerEmployeeId) {
        return employeeRepository.findByTenantIdAndManagerIdAndIsDeletedFalse(tenantId, managerEmployeeId)
            .stream()
            .map(Employee::getUserId)
            .filter(Objects::nonNull)
            .collect(Collectors.toList());
    }
}
```

### 4.4 Combined Resolution

```java
// Combine role-based and relationship-based targeting

/**
 * Example: Notify worker's manager AND HR Manager
 */
public List<UUID> resolveRecipients(UUID tenantId, UUID employeeId, 
                                    RecipientTarget target) {
    List<UUID> recipients = new ArrayList<>();
    
    switch (target) {
        case DIRECT_MANAGER:
            // Only the employee's direct manager
            recipients.addAll(resolveByManager(tenantId, employeeId));
            break;
            
        case MANAGER_AND_HR:
            // Direct manager + HR Manager role
            recipients.addAll(resolveByManager(tenantId, employeeId));
            recipients.addAll(resolveByRole(tenantId, UserRole.HR_MANAGER));
            break;
            
        case ALL_APPROVERS:
            // Manager chain + HR + Admin
            recipients.addAll(resolveHierarchyChain(tenantId, employeeId, 3));
            recipients.addAll(resolveByRole(tenantId, UserRole.HR_MANAGER));
            recipients.addAll(resolveByRole(tenantId, UserRole.ORG_ADMIN));
            break;
            
        case ROLE_ONLY:
            // Only by role (already handled)
            break;
    }
    
    return recipients.stream().distinct().toList();
}
```

### 4.5 Recipient Resolution Matrix

| Scenario | Resolution Strategy | Example |
|----------|-------------------|---------|
| Worker submits leave request | RELATIONSHIP_BASED → DIRECT_MANAGER | John's manager (Jane) gets notified |
| New invoice created | ROLE_BASED → ACCOUNTANT | All Accountants get notified |
| Urgent leave request | COMBINED → MANAGER_AND_HR | Manager + HR Manager notified |
| Low stock alert | ROLE_BASED → SITE_SUPERVISOR + PROJECT_MANAGER | All supervisors and PMs notified |
| System announcement | ROLE_BASED → ALL_USERS or specific role | All users or specific roles |
| Project budget exceeded | ROLE_BASED + DIRECT_PROJECT_MANAGER | Project's PM + Admin notified |

---

## 5. Database Schema Extensions

### 5.1 Employee Manager Relationship (Migration Required)

```sql
-- Add manager_id to employees table
ALTER TABLE employees 
ADD COLUMN manager_id CHAR(36) NULL,
ADD CONSTRAINT fk_employee_manager 
FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL;

CREATE INDEX idx_employee_manager ON employees(manager_id);
```

### 5.2 Enhanced Notification Types Enum

```java
// backend/src/main/java/com/construction/erp/notification/entity/NotificationType.java

public enum NotificationType {
    // Generic types (existing)
    INFO,
    SUCCESS,
    WARNING,
    ERROR,
    ALERT,
    
    // Business-specific types
    LEAVE_REQUEST_SUBMITTED,
    LEAVE_REQUEST_APPROVED,
    LEAVE_REQUEST_REJECTED,
    LEAVE_REQUEST_CANCELLED,
    
    OVERTIME_REQUEST_SUBMITTED,
    OVERTIME_REQUEST_APPROVED,
    OVERTIME_REQUEST_REJECTED,
    
    INVENTORY_LOW_STOCK,
    INVENTORY_CLAIM_SUBMITTED,
    INVENTORY_CLAIM_APPROVED,
    INVENTORY_CLAIM_REJECTED,
    
    INVOICE_CREATED,
    INVOICE_PAID,
    INVOICE_OVERDUE,
    PAYMENT_RECEIVED,
    
    PROJECT_STATUS_CHANGED,
    PROJECT_MILESTONE_REACHED,
    PROJECT_BUDGET_EXCEEDED,
    PROJECT_WORKER_ASSIGNED,
    
    SYSTEM_ANNOUNCEMENT,
    APPROVAL_REMINDER,
    
    // For role-based broadcasts
    ROLE_NOTIFICATION
}
```

### 5.3 Notification Delivery Tracking Table

```sql
-- backend/src/main/java/com/construction/erp/notification/entity/NotificationDelivery.java

CREATE TABLE IF NOT EXISTS notification_deliveries (
    id CHAR(36) PRIMARY KEY,
    notification_id CHAR(36) NOT NULL,
    channel VARCHAR(20) NOT NULL,  -- IN_APP, EMAIL, PUSH, SMS
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',  -- PENDING, SENT, DELIVERED, FAILED
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 3,
    sent_at DATETIME NULL,
    delivered_at DATETIME NULL,
    failure_reason VARCHAR(500) NULL,
    error_details TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
    INDEX idx_delivery_notification (notification_id),
    INDEX idx_delivery_status (status),
    INDEX idx_delivery_channel (channel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 5.4 Notification Event Log Table

```sql
-- For auditing and debugging

CREATE TABLE IF NOT EXISTS notification_events (
    id CHAR(36) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    event_id VARCHAR(36) NOT NULL,
    tenant_id CHAR(36) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id CHAR(36) NOT NULL,
    recipients_resolved TEXT,  -- JSON array of recipient IDs
    recipient_resolution_strategy VARCHAR(50) NOT NULL,
    notifications_created INT DEFAULT 0,
    processing_time_ms INT,
    status VARCHAR(20) NOT NULL,
    error_message VARCHAR(500) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_event_type (event_type),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 6. Notification Service Implementation

### 6.1 Enhanced Notification Service

```java
// backend/src/main/java/com/construction/erp/notification/service/AdvancedNotificationService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvancedNotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationDeliveryRepository deliveryRepository;
    private final RecipientResolutionService recipientService;
    private final SimpMessagingTemplate messagingTemplate;
    private final EmailService emailService;
    private final NotificationPreferenceRepository preferenceRepository;
    
    /**
     * Create notification for multiple recipients
     * Handles deduplication and preference checking
     */
    @Transactional
    public List<Notification> createBulkNotifications(
            UUID tenantId,
            List<UUID> recipientIds,
            String title,
            String message,
            NotificationType type,
            NotificationPriority priority,
            String actionUrl,
            String entityType,
            UUID entityId,
            String category) {
        
        List<Notification> notifications = new ArrayList<>();
        
        for (UUID recipientId : recipientIds) {
            // Check if user wants this type of notification
            if (!shouldNotifyUser(recipientId, tenantId, category)) {
                log.debug("User {} opted out of {} notifications", recipientId, category);
                continue;
            }
            
            Notification notification = Notification.builder()
                .userId(recipientId.toString())
                .title(title)
                .message(message)
                .type(type)
                .priority(priority != null ? priority : NotificationPriority.NORMAL)
                .actionUrl(actionUrl)
                .entityType(entityType)
                .entityId(entityId != null ? entityId.toString() : null)
                .category(category)
                .isRead(false)
                .build();
            
            notification.setTenantId(tenantId);
            notifications.add(notification);
        }
        
        return notificationRepository.saveAll(notifications);
    }

    /**
     * Send notifications with delivery tracking
     */
    public void sendWithTracking(Notification notification) {
        UUID tenantId = notification.getTenantId();
        String userId = notification.getUserId();
        
        // Create delivery records for each channel
        List<NotificationDelivery> deliveries = new ArrayList<>();
        
        // In-app delivery
        NotificationDelivery inAppDelivery = NotificationDelivery.builder()
            .notificationId(notification.getId())
            .channel(DeliveryChannel.IN_APP)
            .status(DeliveryStatus.PENDING)
            .maxAttempts(3)
            .build();
        deliveries.add(inAppDelivery);
        
        // Check email preference
        if (shouldSendEmail(userId, tenantId, notification.getCategory())) {
            NotificationDelivery emailDelivery = NotificationDelivery.builder()
                .notificationId(notification.getId())
                .channel(DeliveryChannel.EMAIL)
                .status(DeliveryStatus.PENDING)
                .maxAttempts(3)
                .build();
            deliveries.add(emailDelivery);
        }
        
        deliveryRepository.saveAll(deliveries);
        
        // Send in-app immediately (WebSocket)
        sendRealTime(notification);
        
        // Queue email for async delivery
        sendEmailAsync(notification);
    }

    private boolean shouldNotifyUser(UUID userId, UUID tenantId, String category) {
        return preferenceRepository.findByUserIdAndTenantId(userId, tenantId)
            .map(pref -> isCategoryEnabled(pref, category))
            .orElse(true); // Default to notify if no preferences set
    }

    private boolean isCategoryEnabled(NotificationPreference pref, String category) {
        if (category == null) return true;
        
        return switch (category.toUpperCase()) {
            case "LEAVE", "OVERTIME" -> pref.isTaskAssignments();
            case "PROJECT", "MILESTONE" -> pref.isProjectUpdates();
            case "MENTION" -> pref.isMentions();
            case "DEADLINE", "REMINDER", "APPROVAL" -> pref.isDeadlineReminders();
            case "SYSTEM", "ALERT", "SECURITY" -> pref.isSecurityAlerts();
            default -> true;
        };
    }
}
```

### 6.2 Event Handler Implementation

```java
// backend/src/main/java/com/construction/erp/notification/event/LeaveRequestEventHandler.java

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
        
        try {
            // Resolve recipients: Only the employee's direct manager
            List<UUID> managers = recipientService.resolveByManager(
                event.getTenantId(), 
                event.getEmployeeId()
            );
            
            if (managers.isEmpty()) {
                log.warn("No manager found for employee: {}", event.getEmployeeId());
                // Fallback: Notify HR Manager
                managers = recipientService.resolveByRole(
                    event.getTenantId(), 
                    UserRole.HR_MANAGER
                );
            }
            
            String title = "New Leave Request" + (event.isUrgent() ? " [URGENT]" : "");
            String message = String.format(
                "Leave request submitted for %s to %s (%d days). Type: %s",
                event.getStartDate(),
                event.getEndDate(),
                ChronoUnit.DAYS.between(event.getStartDate(), event.getEndDate()) + 1,
                event.getLeaveType()
            );
            
            String actionUrl = "/leave-requests/" + event.getLeaveRequestId();
            
            notificationService.createBulkNotifications(
                event.getTenantId(),
                managers,
                title,
                message,
                NotificationType.LEAVE_REQUEST_SUBMITTED,
                event.isUrgent() ? NotificationPriority.HIGH : NotificationPriority.NORMAL,
                actionUrl,
                "LEAVE_REQUEST",
                event.getLeaveRequestId(),
                "LEAVE"
            );
            
        } catch (Exception e) {
            log.error("Failed to process leave request created event", e);
        }
    }

    @Async
    @EventListener
    public void handleLeaveRequestApproved(LeaveRequestApprovedEvent event) {
        log.info("Handling leave request approved event: {}", event.getEventId());
        
        // Notify the employee whose leave was approved
        notificationService.createBulkNotifications(
            event.getTenantId(),
            List.of(event.getEmployeeId()),
            "Leave Request Approved",
            "Your leave request has been approved.",
            NotificationType.LEAVE_REQUEST_APPROVED,
            NotificationPriority.NORMAL,
            "/leave-requests/" + event.getLeaveRequestId(),
            "LEAVE_REQUEST",
            event.getLeaveRequestId(),
            "LEAVE"
        );
    }
}
```

---

## 7. Retry Logic and Delivery Status

### 7.1 Retry Configuration

```java
// backend/src/main/java/com/construction/erp/notification/service/NotificationRetryService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationRetryService {

    private final NotificationDeliveryRepository deliveryRepository;
    private final EmailService emailService;
    private final SimpMessagingTemplate messagingTemplate;
    
    private static final int MAX_RETRY_ATTEMPTS = 3;
    private static final long RETRY_DELAY_SECONDS = 60;

    /**
     * Process failed deliveries with exponential backoff
     */
    @Scheduled(fixedDelay = 60000) // Run every minute
    @Retryable(maxAttempts = 3, backoff = @Backoff(delay = 60000))
    public void processFailedDeliveries() {
        List<NotificationDelivery> failed = deliveryRepository
            .findByStatusAndAttemptsLessThan(DeliveryStatus.FAILED, MAX_RETRY_ATTEMPTS);
        
        for (NotificationDelivery delivery : failed) {
            retryDelivery(delivery);
        }
    }

    private void retryDelivery(NotificationDelivery delivery) {
        delivery.incrementAttempt();
        
        try {
            switch (delivery.getChannel()) {
                case IN_APP:
                    // Re-send WebSocket
                    Notification notification = delivery.getNotification();
                    sendRealTime(notification);
                    delivery.setStatus(DeliveryStatus.SENT);
                    break;
                    
                case EMAIL:
                    // Re-send email
                    emailService.sendEmailAsync(
                        delivery.getNotification().getUserId(),
                        delivery.getNotification().getTitle(),
                        delivery.getNotification().getMessage()
                    );
                    delivery.setStatus(DeliveryStatus.SENT);
                    break;
                    
                case PUSH:
                    // Re-send push (future)
                    break;
                    
                case SMS:
                    // Re-send SMS (future)
                    break;
            }
            
            delivery.setSentAt(LocalDateTime.now());
            
        } catch (Exception e) {
            log.error("Retry failed for delivery: {}", delivery.getId(), e);
            delivery.setStatus(DeliveryStatus.FAILED);
            delivery.setFailureReason(e.getMessage());
        }
        
        deliveryRepository.save(delivery);
    }
}
```

### 7.2 Delivery Status Enum

```java
public enum DeliveryStatus {
    PENDING,      // Created, not yet sent
    SENT,         // Successfully sent to channel
    DELIVERED,    // Confirmed delivered (for push/email)
    FAILED,       // Failed after all retries
    CANCELLED     // Manually cancelled
}
```

---

## 8. API Design

### 8.1 Notification Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/notifications` | GET | Get user notifications (paginated) |
| `/api/v1/notifications/unread` | GET | Get unread notifications |
| `/api/v1/notifications/{id}/read` | PUT | Mark notification as read |
| `/api/v1/notifications/read-all` | PUT | Mark all as read |
| `/api/v1/notifications/{id}` | DELETE | Delete notification |
| `/api/v1/notifications/preferences` | GET | Get notification preferences |
| `/api/v1/notifications/preferences` | PUT | Update preferences |

### 8.2 Broadcast Endpoint (Admin Only)

```
POST /api/v1/notifications/broadcast
Authorization: Bearer {token}
X-Tenant-ID: {tenant_id}
Content-Type: application/json

Request:
{
    "title": "System Maintenance Notice",
    "message": "System will be down for maintenance on...",
    "targetType": "ROLE",  // ROLE, ALL, DEPARTMENT
    "targetValue": "HR_MANAGER",  // role name or null for all
    "priority": "HIGH",
    "category": "SYSTEM",
    "scheduleAt": "2024-01-15T22:00:00Z"  // Optional: schedule for later
}

Response: 201 Created
{
    "notificationId": "uuid",
    "recipientsCount": 15,
    "status": "SCHEDULED",
    "createdAt": "2024-01-10T10:00:00Z"
}
```

### 8.3 Notification Response DTO

```java
public class NotificationResponse {
    private String id;
    private String title;
    private String message;
    private NotificationType type;
    private NotificationPriority priority;
    private boolean isRead;
    private LocalDateTime readAt;
    private String actionUrl;
    private String entityType;
    private String entityId;
    private String category;
    private LocalDateTime createdAt;
    
    // Delivery status for each channel
    private Map<String, DeliveryStatus> deliveryStatus;
}
```

---

## 9. Scalability Considerations

### 9.1 Async Processing Architecture

```mermaid
flowchart LR
    subgraph Producer["Event Producers"]
        Svc1[Leave Service]
        Svc2[Inventory Service]
        Svc3[Project Service]
    end
    
    subgraph MQ["Message Queue"]
        Q[RabbitMQ/Kafka]
    end
    
    subgraph Consumer["Notification Consumers"]
        Hdlr1[Event Handler]
        Hdlr2[Notification Worker]
        Hdlr3[Email Worker]
    end
    
    Svc1 --> Q
    Svc2 --> Q
    Svc3 --> Q
    Q --> Hdlr1
    Q --> Hdlr2
    Q --> Hdlr3
```

### 9.2 Message Queue Integration

For production scalability, integrate with RabbitMQ or Kafka:

```yaml
# application-notification.yml
spring:
  rabbitmq:
    host: ${RABBITMQ_HOST:localhost}
    port: ${RABBITMQ_PORT:5672}
    username: ${RABBITMQ_USER:guest}
    password: ${RABBITMQ_PASS:guest}
    
notification:
  exchange: notification.exchange
  queues:
    notification-created: notification.created.queue
    email-delivery: email.delivery.queue
    retry: notification.retry.queue
```

### 9.3 Caching Strategy

```java
@Service
public class NotificationCacheService {

    private final RedisTemplate<String, Object> redisTemplate;
    
    // Cache user preferences for 1 hour
    private static final Duration PREF_CACHE_TTL = Duration.ofHours(1);
    
    // Cache unread count for 5 minutes
    private static final Duration UNREAD_CACHE_TTL = Duration.ofMinutes(5);
    
    public NotificationPreference getCachedPreferences(UUID userId, UUID tenantId) {
        String key = "notif:pref:" + tenantId + ":" + userId;
        return (NotificationPreference) redisTemplate.opsForValue().get(key);
    }
    
    public void cachePreferences(UUID userId, UUID tenantId, NotificationPreference pref) {
        String key = "notif:pref:" + tenantId + ":" + userId;
        redisTemplate.opsForValue().set(key, pref, PREF_CACHE_TTL);
    }
    
    public void invalidatePreferences(UUID userId, UUID tenantId) {
        String key = "notif:pref:" + tenantId + ":" + userId;
        redisTemplate.delete(key);
    }
}
```

### 9.4 Performance Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| Notification creation | < 50ms | Async, batch inserts |
| WebSocket delivery | < 100ms | In-memory queue |
| Email delivery | < 1s | Background queue |
| Bulk notifications (100 users) | < 500ms | Parallel processing |
| Unread count query | < 10ms | Redis cache |

---

## 10. Implementation Checklist

### Phase 1: Foundation (Week 1)
- [ ] Add `manager_id` to Employee entity and database
- [ ] Update EmployeeRepository with manager queries
- [ ] Create RecipientResolutionService
- [ ] Create NotificationDelivery entity and repository

### Phase 2: Event System (Week 2)
- [ ] Create domain event classes for Leave, Overtime, Inventory, Project, Billing
- [ ] Create EventHandler classes
- [ ] Update services to publish events
- [ ] Add @Async event processing

### Phase 3: Delivery Enhancement (Week 3)
- [ ] Implement delivery tracking
- [ ] Implement retry service
- [ ] Add scheduled job for failed deliveries
- [ ] Create notification events log table

### Phase 4: API & UI (Week 4)
- [ ] Add broadcast endpoint for admins
- [ ] Add notification preferences API
- [ ] Add delivery status to response
- [ ] Frontend notification UI components

---

## 11. Summary

This comprehensive notification system design addresses all requirements:

| Requirement | Implementation |
|-------------|----------------|
| **Role-Based Notifications** | [`RecipientResolutionService.resolveByRole()`](backend/src/main/java/com/construction/erp/notification/service/RecipientResolutionService.java) finds all users with a specific role |
| **Relationship-Aware Notifications** | `resolveByManager()` finds ONLY the employee's assigned manager using `employee.managerId` |
| **Combined Targeting** | Support for role + relationship combined |
| **Event-Driven** | Domain events (LeaveRequestCreatedEvent, etc.) trigger notifications asynchronously |
| **Multi-Channel** | In-app (WebSocket), Email, Push (future), SMS (future) |
| **Delivery Tracking** | [`NotificationDelivery`](backend/src/main/java/com/construction/erp/notification/entity/NotificationDelivery.java) table tracks each channel |
| **Retry Logic** | [`NotificationRetryService`](backend/src/main/java/com/construction/erp/notification/service/NotificationRetryService.java) with exponential backoff |
| **Scalability** | Async processing, message queue support, Redis caching |

The design follows the existing patterns in the codebase and integrates with the current [`NotificationService`](backend/src/main/java/com/construction/erp/notification/service/NotificationService.java), [`EventPublisher`](backend/src/main/java/com/construction/erp/common/event/EventPublisher.java), and [`NotificationPreference`](backend/src/main/java/com/construction/erp/notification/entity/NotificationPreference.java) components.
