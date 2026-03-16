# Construction ERP - Production Readiness Implementation Plan

## Executive Summary

This document provides a **comprehensive, prioritized implementation plan** to transform the Construction ERP from its current state to a **production-ready, enterprise-grade system**.

**Created:** March 10, 2026  
**Timeline:** 6-8 weeks to production  
**Estimated Effort:** 280-320 hours total work

---

## Current State Assessment

### Overall Readiness: **62% Complete**

| Category | Score | Status | Priority |
|----------|-------|--------|----------|
| **Security** | 53/100 | 🔴 **CRITICAL GAPS** | **P0** |
| **RBAC Implementation** | 78/100 | ⚠️ Partial | **P0** |
| **Backend API Coverage** | 64/100 | ⚠️ Gaps | **P0** |
| **Frontend UI/UX** | 68/100 | ⚠️ Needs Work | **P1** |
| **Database & Scalability** | 72/100 | ⚠️ Moderate | **P0** |
| **Testing & Monitoring** | Unknown | ❌ Not Assessed | **P1** |

### Critical Blockers

❌ **21 critical security vulnerabilities** (credentials exposure, unprotected endpoints)  
❌ **8+ route mismatches** between frontend and backend  
❌ **3 roles incomplete** (SUPERVISOR, WORKER, CLIENT)  
❌ **20+ missing API endpoints**  
❌ **54% accessibility compliance** (WCAG 2.1 AA)  
❌ **13 unfiltered findAll() queries** causing performance issues  
❌ **Zero mobile optimization** for data tables

---

## 🎯 PRODUCTION READINESS PHASES

---

## **PHASE 0: IMMEDIATE SECURITY FIXES** ⚡ (2-3 days)

**Goal:** Eliminate **critical security vulnerabilities** that would cause immediate compromise.

### Critical Security Repairs (Priority P0)

#### 1. Remove/Secure DevController (30 min) 🔴
```java
// DELETE ENTIRELY or restrict to dev profile only
// Location: backend/src/main/java/com/construction/erp/dev/DevController.java

// IF keeping for debugging:
@Profile("dev")
@RestController
@RequestMapping("/api/dev")
@RequireCapability(Capability.PLATFORM_ADMIN_ACCESS)
public class DevController {
    // Remove hardcoded credentials from /fix-admin endpoint
    // Add capability checks to ALL endpoints
}
```
**Files:**
- `backend/src/main/java/com/construction/erp/dev/DevController.java`

---

#### 2. Fix JWT Secret Configuration (15 min) 🔴
```properties
# backend/src/main/resources/application.properties
# REMOVE default value - must be environment-configured
jwt.secret=${JWT_SECRET}  # NO default!
jwt.access-token-expiration=900000  # 15 min (keep)
jwt.refresh-token-expiration=172800000  # Change from 7 days to 48 hours
```

**Add validation:**
```java
// backend/src/main/java/com/construction/erp/auth/security/JwtTokenProvider.java
@PostConstruct
public void validateConfiguration() {
    if (jwtSecret == null || jwtSecret.isBlank()) {
        throw new IllegalStateException("JWT_SECRET environment variable MUST be set");
    }
    if (jwtSecret.getBytes(UTF_8).length < 32) {
        throw new IllegalStateException("JWT_SECRET must be at least 256 bits");
    }
}
```
**Files:**
- `backend/src/main/resources/application.properties`
- `backend/src/main/java/com/construction/erp/auth/security/JwtTokenProvider.java`

---

#### 3. Enable Database SSL (10 min) 🔴
```properties
# application.properties
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/construction_erp?useSSL=true&requireSSL=true&serverTimezone=UTC}

# For production, use environment variables:
# DB_URL=jdbc:mysql://secure-host:3306/erp?useSSL=true&requireSSL=true
```
**Files:**
- `backend/src/main/resources/application.properties`

---

#### 4. Add Missing @RequireCapability Annotations (2 hours) 🔴

**Unprotected Controllers:**
```java
// AllowanceController.java
@GetMapping
@RequireCapability(Capability.ALLOWANCE_VIEW)  // ADD
public ResponseEntity<List<Allowance>> getAll() { ... }

// PublicHolidayController.java
@GetMapping
@RequireCapability(Capability.SETTINGS_VIEW)  // ADD
public ResponseEntity<List<PublicHoliday>> getAll() { ... }

// BillingController.java
@GetMapping("/project/{id}")
@RequireCapability(Capability.INVOICE_VIEW_SUMMARY)  // ADD
public ResponseEntity<...> getProjectBilling(@PathVariable UUID id) { ... }

// SettingsController.java - MULTIPLE ENDPOINTS
@GetMapping("{key}")
@RequireCapability(Capability.SETTINGS_READ)  // ADD
public ResponseEntity<Setting> getSetting(@PathVariable String key) { ... }

// EmployeeController.java - MULTIPLE ENDPOINTS
@GetMapping("/{id}")
@RequireCapability(Capability.EMPLOYEE_VIEW)  // ADD
public ResponseEntity<EmployeeResponse> getById(@PathVariable UUID id) { ... }
```

**Files to Update (15+ endpoints):**
- `backend/src/main/java/com/construction/erp/worker/controller/AllowanceController.java`
- `backend/src/main/java/com/construction/erp/employee/controller/PublicHolidayController.java`
- `backend/src/main/java/com/construction/erp/billing/controller/BillingController.java`
- `backend/src/main/java/com/construction/erp/settings/controller/SettingsController.java`
- `backend/src/main/java/com/construction/erp/employee/controller/EmployeeController.java`

---

#### 5. Fix StorageController Path Traversal (1 hour) 🔴
```java
// backend/src/main/java/com/construction/erp/common/controller/StorageController.java

@GetMapping("/file")
@RequireCapability(Capability.FILE_VIEW)  // ADD capability check
public ResponseEntity<InputStreamResource> getFile(@RequestParam String path) {
    // VALIDATE path to prevent traversal
    Path requestedPath = Paths.get(path).normalize().toAbsolutePath();
    Path allowedDir = Paths.get(storageBasePath).normalize().toAbsolutePath();
    
    if (!requestedPath.startsWith(allowedDir)) {
        throw new SecurityException("Access denied: Path traversal attempt detected");
    }
    
    InputStream inputStream = storageService.downloadFile(path);
    return ResponseEntity.ok()...;
}
```
**Files:**
- `backend/src/main/java/com/construction/erp/common/controller/StorageController.java`

---

#### 6. Secure WebSocket Configuration (2 hours) 🔴
```java
// backend/src/main/java/com/construction/erp/config/WebSocketConfig.java

@Override
public void registerStompEndpoints(StompEndpointRegistry registry) {
    registry.addEndpoint("/ws")
            .addInterceptors(new HandshakeInterceptor() {
                @Override
                public boolean beforeHandshake(ServerHttpRequest request, 
                                             ServerHttpResponse response,
                                             WebSocketHandler wsHandler,
                                             Map<String, Object> attributes) {
                    // Extract JWT from query parameter
                    String query = request.getURI().getQuery();
                    String token = extractToken(query);
                    
                    // Validate token
                    if (!jwtTokenProvider.validateToken(token)) {
                        return false;  // Reject handshake
                    }
                    
                    // Store user info in WebSocket session
                    attributes.put("userId", jwtTokenProvider.getUserId(token));
                    attributes.put("tenantId", jwtTokenProvider.getTenantId(token));
                    return true;
                }
            })
            .setAllowedOrigins(allowedOrigins.split(","))
            .withSockJS();
}
```
**Files:**
- `backend/src/main/java/com/construction/erp/config/WebSocketConfig.java`

---

#### 7. Fix NotificationController IDOR (30 min) 🔴
```java
// backend/src/main/java/com/construction/erp/notification/controller/NotificationController.java

@GetMapping
public ResponseEntity<Page<NotificationResponse>> getUserNotifications(
        @AuthenticationPrincipal UserPrincipal principal,  // CHANGE to UserPrincipal
        @RequestParam int page,
        @RequestParam int size) {
    
    // ALWAYS use authenticated user's ID - never trust parameters
    UUID authenticatedUserId = principal.getId();
    UUID tenantId = principal.getTenantId();
    
    Page<NotificationResponse> notifications = 
        notificationService.getUserNotifications(authenticatedUserId, tenantId, page, size);
    return ResponseEntity.ok(notifications);
}
```
**Files:**
- `backend/src/main/java/com/construction/erp/notification/controller/NotificationController.java`

---

#### 8. Enforce HTTPS in Production (30 min) 🔴
```java
// backend/src/main/java/com/construction/erp/config/SecurityConfig.java

@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        .requiresChannel(channel -> 
            channel.anyRequest().requiresSecure())  // ADD THIS
        .csrf(AbstractHttpConfigurer::disable)
        // ... rest of config
    
    return http.build();
}
```

```properties
# application-prod.properties
server.ssl.enabled=true
server.ssl.key-store=${SSL_KEYSTORE_PATH}
server.ssl.key-store-password=${SSL_KEYSTORE_PASSWORD}
server.ssl.key-store-type=PKCS12
server.port=8443
```
**Files:**
- `backend/src/main/java/com/construction/erp/config/SecurityConfig.java`
- `backend/src/main/resources/application-prod.properties` (create)

---

### **Phase 0 Deliverables**

✅ All P0 security vulnerabilities eliminated  
✅ All endpoints protected with capability checks  
✅ Database connections encrypted  
✅ JWT configuration hardened  
✅ WebSocket authentication enforced  
✅ HTTPS enforced in production  

**Estimated Time:** 8-10 hours  
** Assignee:** Backend Security Lead  
**Testing:** Security scan, penetration testing

---

## **PHASE 1: CRITICAL BACKEND FIXES** (Week 1: 5 days)

**Goal:** Fix critical API gaps, route mismatches, and database performance issues.

### Task 1.1: Fix Route Mismatches (4 hours)

#### Daily Logs Route Fix
```java
// BACKEND: Rename routes to match frontend
// FROM: /api/site/logs/*
// TO: /api/daily-logs/*

// backend/src/main/java/com/construction/erp/site/controller/SiteController.java
@RestController
@RequestMapping("/api/daily-logs")  // CHANGE from /api/site/logs
public class DailyLogController {  // RENAME class
    
    @GetMapping
    @RequireCapability(Capability.DAILY_LOG_VIEW)
    public ResponseEntity<Page<DailyLogResponse>> getAllDailyLogs(...) { ... }
    
    @GetMapping("/{id}")
    @RequireCapability(Capability.DAILY_LOG_VIEW)
    public ResponseEntity<DailyLogResponse> getById(@PathVariable UUID id) { ... }
    
    @PostMapping
    @RequireCapability(Capability.DAILY_LOG_CREATE)
    public ResponseEntity<DailyLogResponse> create(@RequestBody DailyLogRequest request) { ... }
}
```

#### Workers Route Fix
```java
// BACKEND: Create unified workers endpoint
// FROM: /api/admin/workers, /api/manager/workers
// TO: /api/workers (capability-based filtering)

// backend/src/main/java/com/construction/erp/worker/controller/WorkerController.java
@RestController
@RequestMapping("/api/workers")  // Unified endpoint
public class WorkerController {
    
    @GetMapping
    @RequireCapability(Capability.WORKER_VIEW)  // Filtered by capability
    public ResponseEntity<Page<WorkerResponse>> getAll(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable) {
        // Service filters based on user's tenant and permissions
        return ResponseEntity.ok(workerService.getAll(principal.getTenantId(), pageable));
    }
}
```

**Files:**
- Move: `SiteController.java` → `DailyLogController.java`
- Update: `WorkerController.java`
- Update imports in all services

---

### Task 1.2: Create Missing Task API (6 hours)

**NEW Controller:**
```java
// backend/src/main/java/com/construction/erp/task/controller/TaskController.java

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {
    
    private final TaskService taskService;
    
    @PostMapping
    @RequireCapability(Capability.TASK_CREATE)
    public ResponseEntity<TaskResponse> createTask(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody TaskCreateRequest request) {
        TaskResponse task = taskService.create(principal.getTenantId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(task);
    }
    
    @GetMapping("/{id}")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<TaskResponse> getById(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        TaskResponse task = taskService.getById(id, principal.getTenantId());
        return ResponseEntity.ok(task);
    }
    
    @GetMapping
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<Page<TaskResponse>> getAll(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID projectId,
            @RequestParam(required = false) String status,
            Pageable pageable) {
        Page<TaskResponse> tasks = taskService.getAll(
            principal.getTenantId(), projectId, status, pageable);
        return ResponseEntity.ok(tasks);
    }
    
    @GetMapping("/my-tasks")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<Page<TaskResponse>> getMyTasks(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable) {
        Page<TaskResponse> tasks = taskService.getMyTasks(
            principal.getId(), principal.getTenantId(), pageable);
        return ResponseEntity.ok(tasks);
    }
    
    @PutMapping("/{id}")
    @RequireCapability(Capability.TASK_UPDATE)
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable UUID id,
            @Valid @RequestBody TaskUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        TaskResponse task = taskService.update(id, request, principal.getTenantId());
        return ResponseEntity.ok(task);
    }
    
    @PutMapping("/{id}/assign")
    @RequireCapability(Capability.TASK_ASSIGN)
    public ResponseEntity<TaskResponse> assignTask(
            @PathVariable UUID id,
            @RequestParam UUID assigneeId,
            @AuthenticationPrincipal UserPrincipal principal) {
        TaskResponse task = taskService.assign(id, assigneeId, principal.getTenantId());
        return ResponseEntity.ok(task);
    }
    
    @PutMapping("/{id}/progress")
    @RequireCapability(Capability.TASK_UPDATE_PROGRESS)
    public ResponseEntity<TaskResponse> updateProgress(
            @PathVariable UUID id,
            @RequestParam int progress,
            @AuthenticationPrincipal UserPrincipal principal) {
        TaskResponse task = taskService.updateProgress(id, progress, principal.getTenantId());
        return ResponseEntity.ok(task);
    }
    
    @DeleteMapping("/{id}")
    @RequireCapability(Capability.TASK_DELETE)
    public ResponseEntity<Void> deleteTask(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        taskService.delete(id, principal.getTenantId());
        return ResponseEntity.noContent().build();
    }
}
```

**New Files to Create:**
- `backend/src/main/java/com/construction/erp/task/controller/TaskController.java`
- `backend/src/main/java/com/construction/erp/task/service/TaskService.java`
- `backend/src/main/java/com/construction/erp/task/dto/TaskCreateRequest.java`
- `backend/src/main/java/com/construction/erp/task/dto/TaskUpdateRequest.java`
- `backend/src/main/java/com/construction/erp/task/dto/TaskResponse.java`

---

### Task 1.3: Add Pagination to All List Endpoints (4 hours)

**Change ALL list methods from:**
```java
// WRONG - Returns entire list
List<PayrollResponse> getAllPayrolls()
```

**To:**
```java
// CORRECT - Returns paginated results
Page<PayrollResponse> getAllPayrolls(Pageable pageable)
```

**Controllers to Update (15+):**
- PayrollController
- InventoryController
- WorkerController
- AttendanceController
- BillingController
- ExpenseController
- SubcontractorController
- ClientController
- BudgetController
- InvoiceController

**Example Fix:**
```java
// BEFORE
@GetMapping
public ResponseEntity<List<PayrollResponse>> getAllPayrolls() {
    return ResponseEntity.ok(payrollService.getAll());
}

// AFTER
@GetMapping
public ResponseEntity<Page<PayrollResponse>> getAllPayrolls(
        @AuthenticationPrincipal UserPrincipal principal,
        Pageable pageable) {
    Page<PayrollResponse> payrolls = payrollService.getAll(
        principal.getTenantId(), pageable);
    return ResponseEntity.ok(payrolls);
}
```

**Files:** 15+ controller files

---

### Task 1.4: Critical Database Optimization (8 hours)

#### Fix EAGER Fetching in User Entity
```java
// backend/src/main/java/com/construction/erp/auth/entity/User.java

// CHANGE FROM:
@ManyToMany(fetch = FetchType.EAGER)  // WRONG - loads roles always
@JoinTable(name = "user_roles", ...)
private Set<Role> roles = new HashSet<>();

// TO:
@ManyToMany(fetch = FetchType.LAZY)  // CORRECT - loads on demand
@JoinTable(name = "user_roles", ...)
private Set<Role> roles = new HashSet<>();
```

**Add @EntityGraph to UserRepository:**
```java
// backend/src/main/java/com/construction/erp/auth/repository/UserRepository.java

@EntityGraph(attributePaths = {"roles", "roles.permissions"})
Optional<User> findByEmailAndTenantId(String email, UUID tenantId);

@EntityGraph(attributePaths = {"roles"})
Optional<User> findByIdAndTenantId(UUID id, UUID tenantId);
```

#### Replace findAll() with Filtered Queries

**Fix 13 instances:**
```java
// WRONG - Loads entire database
List<Permission> permissions = permissionRepository.findAll();

// CORRECT - Loads only needed data
List<Permission> permissions = permissionRepository.findByRoleId(roleId);
```

**Files to Update:**
- `RoleManagementService.java` - Replace `permissionRepository.findAll()`
- `BidService.java` - Replace `bidRepository.findAll()` with `findByTenantId()`
- `ReportService.java` - Add tenant filtering to all queries
- `WorkerDocumentService.java` - Add tenant filtering (CRITICAL - currently global!)
- ... (10+ more files)

#### Add Missing Database Indexes

**Create migration:**
```sql
-- backend/src/main/resources/db/migration/V21__add_performance_indexes.sql

-- Critical indexes for RBAC performance
CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);
CREATE INDEX idx_role_permissions_role ON role_permissions(role_id);

-- Billing performance
CREATE INDEX idx_invoice_items_invoice ON billing_items(invoice_id);
CREATE INDEX idx_invoices_project_tenant ON invoices(project_id, tenant_id);

-- HR performance
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status, tenant_id);
CREATE INDEX idx_attendance_worker_date ON attendance(worker_id, attendance_date, tenant_id);

-- Project management
CREATE INDEX idx_employee_manager ON employees(manager_id);
CREATE INDEX idx_tasks_project_status ON tasks(project_id, status, tenant_id);
```

#### Add Query Timeout
```properties
# application.properties
spring.jpa.properties.javax.persistence.query.timeout=30000
spring.jpa.properties.hibernate.query.fail_on_pagination_over_collection_fetch=true
```

**Files:**
- `backend/src/main/java/com/construction/erp/auth/entity/User.java`
- `backend/src/main/java/com/construction/erp/auth/repository/UserRepository.java`
- 10+ service files with findAll()
- `backend/src/main/resources/db/migration/V21__add_performance_indexes.sql` (new)
- `backend/src/main/resources/application.properties`

---

### **Phase 1 Deliverables**

✅ All route mismatches resolved  
✅ Task API fully implemented  
✅ All endpoints paginated  
✅ Database queries optimized (10-30x faster)  
✅ 9 critical indexes added  

**Estimated Time:** 22 hours (5 days @ 4-5 hours/day)  
**Assignee:** Backend Lead + Database Admin  
**Testing:** Integration tests, load testing

---

## **PHASE 2: COMPLETE ROLE IMPLEMENTATION** (Week 2: 5 days)

**Goal:** Complete SUPERVISOR, WORKER, and CLIENT role implementations.

### Task 2.1: Complete SUPERVISOR Role (12 hours)

#### Add Missing Capabilities to RoleCapabilityService
```java
// backend/src/main/java/com/construction/erp/auth/service/RoleCapabilityService.java

private List<Capability> getSupervisorCapabilities() {
    return List.of(
        // Existing
        Capability.PROJECT_VIEW_OPERATIONAL,
        Capability.TASK_ASSIGN,
        Capability.TASK_VIEW,
        Capability.ATTENDANCE_MARK,
        Capability.ATTENDANCE_APPROVE,
        Capability.ATTENDANCE_VIEW,
        Capability.DAILY_LOG_UPLOAD,
        Capability.DAILY_LOG_VIEW,
        Capability.DAILY_LOG_CREATE,
        Capability.INVENTORY_CREATE,
        Capability.INVENTORY_VIEW,
        Capability.INVENTORY_UPDATE,
        Capability.INVENTORY_CLAIM_CREATE,
        Capability.INVENTORY_CLAIM_APPROVE,
        Capability.WORKER_VIEW_OPERATIONAL,
        Capability.REPORT_VIEW_ATTENDANCE,
        Capability.ATTENDANCE_REPORT_VIEW,
        Capability.PAYSLIP_VIEW,
        Capability.SETTINGS_VIEW,
        Capability.DASHBOARD_VIEW,
        
        // ADD THESE:
        Capability.TASK_CREATE,
        Capability.TASK_UPDATE,
        Capability.TASK_DELETE,
        Capability.WORKER_ASSIGN,
        Capability.WORKER_REMOVE,
        Capability.BUDGET_VIEW_INTERNAL,
        Capability.BUDGET_VIEW_SUMMARY,
        Capability.SUBCONTRACTOR_VIEW,
        Capability.CLIENT_VIEW
    );
}
```

#### Create New Frontend Routes
```jsx
// frontend/src/config/roleConfig.js - Add to FIELD_OPS navigation

navigation: [
    // ... existing items
    { icon: <Assignment />, label: 'Tasks', path: '/app/supervisor/tasks' },
    { icon: <AddTask />, label: 'Create Task', path: '/app/supervisor/tasks/new' },  // ADD
    { icon: <People />, label: 'Workers', path: '/app/supervisor/workers' },  // ADD
    { icon: <AccountBalance />, label: 'Budget', path: '/app/supervisor/budget' },  // ADD
    { icon: <Business />, label: 'Subcontractors', path: '/app/supervisor/subcontractors' },  // ADD
]
```

#### Create Task Creation Page
```jsx
// frontend/src/pages/supervisor/TaskCreatePage.jsx (NEW FILE)

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, MenuItem } from '@mui/material';
import { taskService } from '../../services/taskService';

export default function TaskCreatePage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        projectId: '',
        assigneeId: '',
        priority: 'MEDIUM',
        dueDate: ''
    });
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        const created = await taskService.createTask(formData);
        if (created) {
            navigate('/app/supervisor/tasks');
        }
    };
    
    return (
        <Box component="form" onSubmit={handleSubmit}>
            <TextField
                label="Task Title"
                fullWidth
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
            {/* More fields... */}
            <Button type="submit" variant="contained">Create Task</Button>
        </Box>
    );
}
```

#### Expand SiteManagerDashboard
```jsx
// frontend/src/pages/dashboards/SiteManagerDashboard.jsx

// ADD budget metrics, safety metrics, equipment utilization
<Grid container spacing={3}>
    {/* Existing: Attendance & Tasks */}
    
    {/* ADD: Budget Tracking */}
    <Grid item xs={12} md={6}>
        <GlassCard title="Budget Status">
            <BudgetOverviewChart projectBudget={budgetData} />
        </GlassCard>
    </Grid>
    
    {/* ADD: Team Performance */}
    <Grid item xs={12} md={6}>
        <GlassCard title="Team Performance">
            <TeamMetrics data={teamData} />
        </GlassCard>
    </Grid>
</Grid>
```

**New Files:**
- `frontend/src/pages/supervisor/TaskCreatePage.jsx`
- `frontend/src/pages/supervisor/WorkersPage.jsx`
- `frontend/src/pages/supervisor/BudgetPage.jsx`
- Update: `frontend/src/config/roleConfig.js`
- Update: `frontend/src/pages/dashboards/SiteManagerDashboard.jsx`
- Update: `backend/src/main/java/com/construction/erp/auth/service/RoleCapabilityService.java`

---

### Task 2.2: Complete WORKER Role (10 hours)

#### Add Leave & Overtime Capabilities
```java
// Add to RoleCapabilityService.java

private List<Capability> getWorkerCapabilities() {
    return List.of(
        // Existing
        Capability.TASK_VIEW,
        Capability.TASK_UPDATE_PROGRESS,
        Capability.ATTENDANCE_SELF_MARK,
        Capability.PROJECT_VIEW_OPERATIONAL,
        Capability.INVENTORY_CLAIM_CREATE,
        Capability.INVENTORY_CLAIM_VIEW,
        Capability.PAYSLIP_VIEW,
        Capability.WORKER_VIEW_SELF,
        Capability.DASHBOARD_VIEW,
        
        // ADD:
        Capability.LEAVE_REQUEST_CREATE,
        Capability.LEAVE_REQUEST_VIEW_OWN,
        Capability.OVERTIME_REQUEST_CREATE,
        Capability.OVERTIME_REQUEST_VIEW_OWN,
        Capability.CERTIFICATION_VIEW
    );
}
```

#### Create Leave Request API
```java
// backend/src/main/java/com/construction/erp/hr/controller/LeaveRequestController.java (NEW)

@RestController
@RequestMapping("/api/leave-requests")
@RequiredArgsConstructor
public class LeaveRequestController {
    
    private final LeaveRequestService leaveRequestService;
    
    @PostMapping
    @RequireCapability(Capability.LEAVE_REQUEST_CREATE)
    public ResponseEntity<LeaveRequestResponse> createRequest(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody LeaveRequestCreateRequest request) {
        LeaveRequestResponse created = leaveRequestService.create(
            principal.getId(), principal.getTenantId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
    
    @GetMapping("/my-requests")
    @RequireCapability(Capability.LEAVE_REQUEST_VIEW_OWN)
    public ResponseEntity<Page<LeaveRequestResponse>> getMyRequests(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable) {
        Page<LeaveRequestResponse> requests = leaveRequestService.getByEmployee(
            principal.getId(), principal.getTenantId(), pageable);
        return ResponseEntity.ok(requests);
    }
    
    @PutMapping("/{id}/cancel")
    @RequireCapability(Capability.LEAVE_REQUEST_CREATE)  // Can cancel own
    public ResponseEntity<LeaveRequestResponse> cancelRequest(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        LeaveRequestResponse request = leaveRequestService.cancel(
            id, principal.getId(), principal.getTenantId());
        return ResponseEntity.ok(request);
    }
}
```

#### Create Leave Request Page
```jsx
// frontend/src/pages/worker/LeaveRequestsPage.jsx (NEW)

export default function LeaveRequestsPage() {
    const [requests, setRequests] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    
    const handleSubmit = async (formData) => {
        await leaveService.createRequest(formData);
        loadRequests();
        setOpenDialog(false);
    };
    
    return (
        <Box>
            <Button onClick={() => setOpenDialog(true)}>New Leave Request</Button>
            
            <Table>
                {requests.map(req => (
                    <TableRow key={req.id}>
                        <TableCell>{req.leaveType}</TableCell>
                        <TableCell>{req.startDate} - {req.endDate}</TableCell>
                        <TableCell>
                            <Chip label={req.status} color={statusColor(req.status)} />
                        </TableCell>
                    </TableRow>
                ))}
            </Table>
            
            <LeaveRequestDialog 
                open={openDialog} 
                onClose={() => setOpenDialog(false)}
                onSubmit={handleSubmit}
            />
        </Box>
    );
}
```

#### Create Dedicated Worker Dashboard
```jsx
// frontend/src/pages/dashboards/WorkerDashboard.jsx (NEW - replace EmployeeDashboard reuse)

export default function WorkerDashboard() {
    const [data, setData] = useState(null);
    
    useEffect(() => {
        loadWorkerDashboard();
    }, []);
    
    return (
        <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
                <GlassCard title="My Tasks">
                    <TaskList tasks={data?.myTasks} />
                </GlassCard>
            </Grid>
            
            <Grid item xs={12} md={6}>
                <GlassCard title="Attendance">
                    <AttendanceSummary data={data?.attendance} />
                </GlassCard>
            </Grid>
            
            <Grid item xs={12} md={6}>
                <GlassCard title="Leave Balance">
                    <LeaveBalance data={data?.leaveBalance} />
                </GlassCard>
            </Grid>
            
            <Grid item xs={12} md={6}>
                <GlassCard title="Performance">
                    <PerformanceChart data={data?.performance} />
                </GlassCard>
            </Grid>
        </Grid>
    );
}
```

**New Files:**
- `backend/src/main/java/com/construction/erp/hr/controller/LeaveRequestController.java`
- `backend/src/main/java/com/construction/erp/hr/controller/OvertimeRequestController.java`
- `backend/src/main/java/com/construction/erp/hr/service/LeaveRequestService.java`
- `backend/src/main/java/com/construction/erp/hr/dto/LeaveRequest*.java` (DTOs)
- `frontend/src/pages/worker/LeaveRequestsPage.jsx`
- `frontend/src/pages/worker/OvertimeRequestsPage.jsx`
- `frontend/src/pages/dashboards/WorkerDashboard.jsx`
- Update: `frontend/src/config/roleConfig.js`

---

### Task 2.3: Complete CLIENT Role (10 hours)

#### Create Dedicated Client Dashboard
```jsx
// frontend/src/pages/dashboards/ClientDashboard.jsx (NEW - CRITICAL)

export default function ClientDashboard() {
    const [projects, setProjects] = useState([]);
    const [milestones, setMilestones] = useState([]);
    const [invoices, setInvoices] = useState([]);
    
    useEffect(() => {
        loadClientDashboard();
    }, []);
    
    return (
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <Typography variant="h4">My Projects</Typography>
            </Grid>
            
            <Grid item xs={12} md={8}>
                <GlassCard title="Project Progress">
                    {projects.map(project => (
                        <ProjectProgressCard 
                            key={project.id}
                            project={project}
                            showDetailsLink
                        />
                    ))}
                </GlassCard>
            </Grid>
            
            <Grid item xs={12} md={4}>
                <GlassCard title="Upcoming Milestones">
                    <MilestoneList milestones={milestones} />
                </GlassCard>
            </Grid>
            
            <Grid item xs={12} md={6}>
                <GlassCard title="Recent Invoices">
                    <InvoiceList invoices={invoices} />
                </GlassCard>
            </Grid>
            
            <Grid item xs={12} md={6}>
                <GlassCard title="Project Team">
                    <TeamDirectory />
                </GlassCard>
            </Grid>
        </Grid>
    );
}
```

#### Create Project Progress Detail Page
```jsx
// frontend/src/pages/client/ProjectProgressPage.jsx (NEW)

export default function ProjectProgressPage() {
    const { projectId } = useParams();
    const [project, setProject] = useState(null);
    
    return (
        <Box>
            <Typography variant="h5">{project?.name}</Typography>
            
            {/* Timeline View */}
            <ProjectTimeline milestones={project?.milestones} />
            
            {/* Budget Utilization (read-only) */}
            <BudgetUtilizationChart data={project?.budget} />
            
            {/* Daily Updates */}
            <DailyUpdatesLog projectId={projectId} />
            
            {/* Team Members */}
            <TeamMembersSection projectId={projectId} />
        </Box>
    );
}
```

#### Add Client-Specific Backend Endpoints
```java
// backend/src/main/java/com/construction/erp/client/controller/ClientPortalController.java

// ADD these endpoints:

@GetMapping("/projects/{id}/progress")
@RequireCapability(Capability.PROJECT_VIEW_EXTERNAL)
public ResponseEntity<ProjectProgressResponse> getProjectProgress(
        @PathVariable UUID id,
        @AuthenticationPrincipal UserPrincipal principal) {
    ProjectProgressResponse progress = clientPortalService.getProjectProgress(
        id, principal.getTenantId());
    return ResponseEntity.ok(progress);
}

@GetMapping("/projects/{id}/daily-updates")
@RequireCapability(Capability.PROJECT_VIEW_EXTERNAL)
public ResponseEntity<Page<DailyLogResponse>> getProjectDailyUpdates(
        @PathVariable UUID id,
        @AuthenticationPrincipal UserPrincipal principal,
        Pageable pageable) {
    Page<DailyLogResponse> updates = clientPortalService.getDailyUpdates(
        id, principal.getTenantId(), pageable);
    return ResponseEntity.ok(updates);
}

@GetMapping("/projects/{id}/team")
@RequireCapability(Capability.PROJECT_VIEW_EXTERNAL)
public ResponseEntity<List<TeamMemberResponse>> getProjectTeam(
        @PathVariable UUID id,
        @AuthenticationPrincipal UserPrincipal principal) {
    List<TeamMemberResponse> team = clientPortalService.getProjectTeam(
        id, principal.getTenantId());
    return ResponseEntity.ok(team);
}
```

**New Files:**
- `frontend/src/pages/dashboards/ClientDashboard.jsx` (CRITICAL - currently wrong)
- `frontend/src/pages/client/ProjectProgressPage.jsx`
- `frontend/src/pages/client/DailyUpdatesPage.jsx`
- `frontend/src/components/client/ProjectTimeline.jsx`
- Update: `backend/src/main/java/com/construction/erp/client/controller/ClientPortalController.java`
- Update: `backend/src/main/java/com/construction/erp/client/service/ClientPortalService.java`
- Update: `frontend/src/config/roleConfig.js`

---

### **Phase 2 Deliverables**

✅ SUPERVISOR role 100% complete (task creation, budget view, worker management)  
✅ WORKER role 100% complete (leave/overtime requests, dedicated dashboard)  
✅ CLIENT role 100% complete (dedicated dashboard, project progress tracking)  
✅ All 8 roles fully functional  

**Estimated Time:** 32 hours (5 days @ 6-7 hours/day)  
**Assignee:** Full-stack team (2 developers)  
**Testing:** Role-based testing, user acceptance testing

---

## **PHASE 3: UI/UX IMPROVEMENTS** (Week 3: 5 days)

**Goal:** Fix accessibility, make tables mobile-friendly, improve usability.

### Task 3.1: Accessibility Fixes (8 hours)

#### Add ARIA Labels to All Action Buttons
```jsx
// Pattern to apply across all components

// BEFORE
<IconButton onClick={handleDelete}>
    <Delete />
</IconButton>

// AFTER
<IconButton 
    onClick={handleDelete}
    aria-label="Delete item"
>
    <Delete />
</IconButton>
```

#### Add Landmarks to DashboardLayout
```jsx
// frontend/src/layouts/DashboardLayout.jsx

<Box sx={{ display: 'flex' }}>
    <nav role="navigation" aria-label="Main navigation">  {/* ADD */}
        <Drawer>
            <List>
                {navItems.map(item => (
                    <ListItem key={item.path} aria-label={item.label}> {/* ADD */}
                        ...
                    </ListItem>
                ))}
            </List>
        </Drawer>
    </nav>
    
    <main role="main" id="main-content">  {/* ADD */}
        <Outlet />
    </main>
</Box>

{/* ADD Skip Link */}
<a href="#main-content" className="skip-link">Skip to content</a>
```

#### Add Focus Indicators
```css
/* frontend/src/index.css */

/* ADD visible focus indicators */
*:focus-visible {
    outline: 3px solid var(--color-primary);
    outline-offset: 2px;
    border-radius: 4px;
}

/* Skip link styling */
.skip-link {
    position: absolute;
    left: -9999px;
    z-index: 999;
    padding: 1rem;
    background: var(--color-primary);
    color: white;
}

.skip-link:focus {
    left: 50%;
    top: 0;
    transform: translateX(-50%);
}
```

#### Fix Form Accessibility
```jsx
// Pattern for all forms

// BEFORE
<TextField label="Email" error={errors.email} />
{errors.email && <FormHelperText error>{errors.email}</FormHelperText>}

// AFTER
<TextField 
    label="Email" 
    error={Boolean(errors.email)}
    helperText={errors.email}
    aria-describedby="email-error"  // ADD
    aria-invalid={Boolean(errors.email)}  // ADD
    inputProps={{
        'aria-required': true,  // ADD
        'aria-label': 'Email address'  // ADD
    }}
/>
```

**Files to Update (100+):**
- All button components across `/pages` and `/components`
- `frontend/src/layouts/DashboardLayout.jsx`
- `frontend/src/index.css`
- All form components

---

### Task 3.2: Mobile-Responsive Tables (12 hours)

#### Create Responsive Table Wrapper
```jsx
// frontend/src/components/ui/ResponsiveTable.jsx (NEW)

import { useResponsive } from '../../hooks/useResponsive';

export default function ResponsiveTable({ 
    columns, 
    data, 
    renderCard,  // Mobile card renderer
    renderRow    // Desktop row renderer
}) {
    const { isMobile } = useResponsive();
    
    if (isMobile) {
        return (
            <Stack spacing={2}>
                {data.map(item => renderCard(item))}
            </Stack>
        );
    }
    
    return (
        <TableContainer>
            <Table>
                <TableHead>
                    <TableRow>
                        {columns.map(col => (
                            <TableCell key={col.field}>{col.header}</TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data.map(item => renderRow(item))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
```

#### Convert WorkersModule to Responsive
```jsx
// frontend/src/modules/workers/WorkersModule.jsx

import ResponsiveTable from '../../components/ui/ResponsiveTable';

const columns = [
    { field: 'name', header: 'Worker Name' },
    { field: 'role', header: 'Role' },
    { field: 'status', header: 'Status' }
];

const renderCard = (worker) => (
    <Card key={worker.id} sx={{ p: 2 }}>
        <Typography variant="h6">{worker.fullName}</Typography>
        <Typography variant="body2" color="text.secondary">{worker.position}</Typography>
        <Chip label={worker.employment.status} size="small" />
        <Button startIcon={<Edit />} size="small">Edit</Button>
    </Card>
);

const renderRow = (worker) => (
    <TableRow key={worker.id}>
        <TableCell>{worker.fullName}</TableCell>
        <TableCell>{worker.position}</TableCell>
        <TableCell><Chip label={worker.employment.status} /></TableCell>
        <TableCell>
            <IconButton aria-label="Edit worker"><Edit /></IconButton>
        </TableCell>
    </TableRow>
);

return (
    <ResponsiveTable 
        columns={columns}
        data={workers}
        renderCard={renderCard}
        renderRow={renderRow}
    />
);
```

#### Fix Touch Target Sizes
```javascript
// frontend/src/theme/components.js

MuiIconButton: {
    styleOverrides: {
        root: {
            // CHANGE from 24px to 44px on mobile
            '@media (max-width: 600px)': {
                padding: '10px',  // 44px total with icon
                minWidth: '44px',
                minHeight: '44px'
            }
        }
    }
}
```

**Files to Update:**
- Create: `frontend/src/components/ui/ResponsiveTable.jsx`
- Update: `frontend/src/modules/workers/WorkersModule.jsx`
- Update: `frontend/src/pages/projects/ProjectsPage.jsx`
- Update: `frontend/src/pages/inventory/InventoryPage.jsx`
- Update: `frontend/src/pages/billing/InvoicesPage.jsx`
- Update: `frontend/src/pages/attendance/AttendancePage.jsx`
- Update: `frontend/src/theme/components.js`

---

### Task 3.3: Add Confirmation Dialogs (4 hours)

#### Create Reusable ConfirmationDialog
```jsx
// frontend/src/components/ui/ConfirmationDialog.jsx (NEW)

export default function ConfirmationDialog({ 
    open, 
    onClose, 
    onConfirm, 
    title, 
    message, 
    confirmText = 'Confirm',
    severity = 'warning'  // 'warning' | 'error'
}) {
    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>
                {severity === 'error' && <Warning color="error" />}
                {title}
            </DialogTitle>
            <DialogContent>
                <Typography>{message}</Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button 
                    onClick={onConfirm} 
                    color={severity === 'error' ? 'error' : 'warning'}
                    variant="contained"
                >
                    {confirmText}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
```

#### Add Confirmation to Delete Actions
```jsx
// Pattern to apply everywhere

const [confirmDelete, setConfirmDelete] = useState(null);

const handleDelete = async () => {
    await workerService.deleteWorker(confirmDelete.id);
    setConfirmDelete(null);
    loadWorkers();
};

return (
    <>
        <IconButton 
            onClick={() => setConfirmDelete(worker)}
            aria-label="Delete worker"
        >
            <Delete />
        </IconButton>
        
        <ConfirmationDialog
            open={!!confirmDelete}
            onClose={() => setConfirmDelete(null)}
            onConfirm={handleDelete}
            title="Delete Worker"
            message={`Are you sure you want to delete ${confirmDelete?.fullName}? This action cannot be undone.`}
            severity="error"
            confirmText="Delete"
        />
    </>
);
```

**Files:**
- Create: `frontend/src/components/ui/ConfirmationDialog.jsx`
- Update: All pages with delete/archive actions (30+ files)

---

### Task 3.4: Loading State Coverage (4 hours)

#### Add Loading Indicators to Forms
```jsx
// Pattern for all form submissions

const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        await workerService.createWorker(formData);
        navigate('/dashboard/workers');
    } catch (error) {
        setError(error.message);
    } finally {
        setLoading(false);
    }
};

return (
    <form onSubmit={handleSubmit}>
        {/* Form fields */}
        <LoadingButton
            type="submit"
            loading={loading}
            variant="contained"
        >
            Create Worker
        </LoadingButton>
    </form>
);
```

**Files to Update:**
- All form submission components (40+ files)

---

### **Phase 3 Deliverables**

✅ WCAG 2.1 AA compliance improved to 85%+  
✅ All tables mobile-responsive with card fallbacks  
✅ All destructive actions have confirmation dialogs  
✅ Touch targets meet 44px minimum on mobile  
✅ Consistent loading states across all forms  

**Estimated Time:** 28 hours (5 days @ 5-6 hours/day)  
**Assignee:** Frontend Lead + UX Designer  
**Testing:** Accessibility audit (Lighthouse), mobile device testing, usability testing

---

## **PHASE 4: PRODUCTION DEPLOYMENT** (Week 4: 3-5 days)

**Goal:** Deploy to production with monitoring, backups, and documentation.

### Task 4.1: Environment Configuration (2 hours)

#### Create Production Environment Files
```bash
# .env.production (Backend)
DB_URL=jdbc:mysql://prod-db.example.com:3306/construction_erp?useSSL=true&requireSSL=true
DB_USERNAME=${PROD_DB_USER}
DB_PASSWORD=${PROD_DB_PASS}

JWT_SECRET=${PROD_JWT_SECRET}  # 256-bit minimum
JWT_ACCESS_TOKEN_EXPIRY=900000
JWT_REFRESH_TOKEN_EXPIRY=172800000

AWS_ACCESS_KEY=${AWS_ACCESS_KEY}
AWS_SECRET_KEY=${AWS_SECRET_KEY}
AWS_S3_BUCKET=${AWS_S3_BUCKET}

CORS_ALLOWED_ORIGINS=https://app.example.com,https://admin.example.com

SPRING_PROFILES_ACTIVE=prod
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_COM_CONSTRUCTION_ERP=DEBUG

SERVER_PORT=8443
SERVER_SSL_ENABLED=true
SERVER_SSL_KEY_STORE=/path/to/keystore.p12
SERVER_SSL_KEY_STORE_PASSWORD=${SSL_KEYSTORE_PASSWORD}
```

```bash
# .env.production (Frontend)
VITE_API_BASE_URL=https://api.example.com
VITE_WS_URL=wss://api.example.com/ws
VITE_ENVIRONMENT=production
```

#### Update Docker Compose for Production
```yaml
# docker-compose.prod.yml

version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8443:8443"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DB_URL=${DB_URL}
      - DB_USERNAME=${DB_USERNAME}
      - DB_PASSWORD=${DB_PASSWORD}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "https://localhost:8443/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "443:443"
    environment:
      - VITE_API_BASE_URL=https://api.example.com
    restart: always

  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=${DB_ROOT_PASSWORD}
      - MYSQL_DATABASE=construction_erp
    volumes:
      - db_data:/var/lib/mysql
    restart: always
    command: --default-authentication-plugin=mysql_native_password

  redis:
    image: redis:7-alpine
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}

volumes:
  db_data:
```

---

### Task 4.2: Database Backup & Recovery (2 hours)

#### Automated Backup Script
```bash
#!/bin/bash
# scripts/backup-database.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_NAME="construction_erp"

# Full backup
mysqldump -u ${DB_USERNAME} -p${DB_PASSWORD} \
    --single-transaction \
    --quick \
    --lock-tables=false \
    ${DB_NAME} > ${BACKUP_DIR}/backup_${DATE}.sql

# Compress
gzip ${BACKUP_DIR}/backup_${DATE}.sql

# Upload to S3
aws s3 cp ${BACKUP_DIR}/backup_${DATE}.sql.gz \
    s3://{BACKUP_BUCKET}/database-backups/

# Keep only last 30 days locally
find ${BACKUP_DIR} -name "backup_*.sql.gz" -mtime +30 -delete

echo "Backup completed: backup_${DATE}.sql.gz"
```

#### Cron Job for Daily Backups
```bash
# Add to crontab
0 2 * * * /path/to/scripts/backup-database.sh >> /var/log/backup.log 2>&1
```

---

### Task 4.3: Monitoring & Logging (4 hours)

#### Enable Spring Boot Actuator Endpoints
```properties
# application-prod.properties

management.endpoints.web.exposure.include=health,info,metrics,prometheus
management.endpoint.health.show-details=always
management.metrics.enable.jvm=true
management.metrics.enable.process=true
management.metrics.enable.system=true
```

#### Add Application Logging Configuration
```xml
<!-- backend/src/main/resources/logback-spring.xml -->

<configuration>
    <springProfile name="prod">
        <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
            <file>/var/log/construction-erp/application.log</file>
            <rollingPolicy class="ch.qos.logback.core.rolling.TimeBasedRollingPolicy">
                <fileNamePattern>/var/log/construction-erp/application-%d{yyyy-MM-dd}.log</fileNamePattern>
                <maxHistory>30</maxHistory>
            </rollingPolicy>
            <encoder>
                <pattern>%d{ISO8601} [%thread] %-5level %logger{36} - %msg%n</pattern>
            </encoder>
        </appender>
        
        <root level="INFO">
            <appender-ref ref="FILE" />
        </root>
    </springProfile>
</configuration>
```

#### Health Check Endpoint
```java
// backend/src/main/java/com/construction/erp/config/HealthCheckController.java

@RestController
@RequestMapping("/api/health")
public class HealthCheckController {
    
    @Autowired
    private DataSource dataSource;
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("timestamp", Instant.now());
        
        // Check database
        try (Connection conn = dataSource.getConnection()) {
            health.put("database", "UP");
        } catch (Exception e) {
            health.put("database", "DOWN");
            health.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(health);
        }
        
        return ResponseEntity.ok(health);
    }
}
```

---

### Task 4.4: SSL/TLS Certificate Setup (2 hours)

#### Let's Encrypt SSL Certificate
```bash
# Install certbot
sudo apt-get update
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d api.example.com

# Convert to PKCS12 format for Spring Boot
openssl pkcs12 -export \
    -in /etc/letsencrypt/live/api.example.com/fullchain.pem \
    -inkey /etc/letsencrypt/live/api.example.com/privkey.pem \
    -out /etc/ssl/keystore.p12 \
    -name tomcat \
    -CAfile /etc/letsencrypt/live/api.example.com/chain.pem \
    -caname root
```

#### Auto-Renewal Cron Job
```bash
# Renew certificate monthly
0 3 1 * * certbot renew --quiet && systemctl restart construction-erp
```

---

### Task 4.5: Deployment Script (2 hours)

#### Automated Deployment
```bash
#!/bin/bash
# scripts/deploy-production.sh

set -e  # Exit on error

echo "=== Starting Production Deployment ==="

# 1. Pull latest code
git pull origin main

# 2. Run database migrations
echo "Running database migrations..."
cd backend
mvn flyway:migrate -Pprod

# 3. Build backend
echo "Building backend..."
mvn clean package -DskipTests -Pprod

# 4. Build frontend
echo "Building frontend..."
cd ../frontend
npm run build

# 5. Stop existing services
echo "Stopping existing services..."
docker-compose -f docker-compose.prod.yml down

# 6. Start new services
echo "Starting new services..."
docker-compose -f docker-compose.prod.yml up -d

# 7. Health check
echo "Waiting for services to start..."
sleep 30

HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://api.example.com/api/health)

if [ "$HEALTH_STATUS" -eq 200 ]; then
    echo "✅ Deployment successful!"
else
    echo "❌ Deployment failed! Health check returned $HEALTH_STATUS"
    docker-compose -f docker-compose.prod.yml logs
    exit 1
fi

echo "=== Deployment Complete ==="
```

---

### Task 4.6: Documentation (4 hours)

#### Create Production Runbook
```markdown
# Construction ERP - Production Runbook

## Deployment

### Prerequisites
- Docker & Docker Compose installed
- SSL certificates configured
- Environment variables set

### Deployment Steps
1. Run `./scripts/deploy-production.sh`
2. Verify health: `curl https://api.example.com/api/health`
3. Check logs: `docker-compose -f docker-compose.prod.yml logs -f`

## Monitoring

- **Application Logs**: `/var/log/construction-erp/application.log`
- **Database Backups**: `/backups/` (synced to S3)
- **Health Check**: `https://api.example.com/api/health`
- **Metrics**: `https://api.example.com/actuator/metrics`

## Troubleshooting

### Backend Won't Start
- Check logs: `docker logs construction-erp-backend`
- Verify database connection: Check DB_URL, DB_USERNAME, DB_PASSWORD
- Verify JWT_SECRET is set

### Database Connection Issues
- Check MySQL status: `docker logs construction-erp-db`
- Verify SSL configuration: `useSSL=true&requireSSL=true`

### Performance Issues
- Check database indexes: Run `EXPLAIN` on slow queries
- Monitor connection pool: Check HikariCP metrics
- Check Redis cache: `docker logs construction-erp-redis`

## Rollback Procedure

1. Stop current services: `docker-compose -f docker-compose.prod.yml down`
2. Checkout previous version: `git checkout <previous-tag>`
3. Restore database: `mysql -u root -p < /backups/backup_YYYYMMDD.sql`
4. Deploy: `./scripts/deploy-production.sh`
```

---

### **Phase 4 Deliverables**

✅ Production environment configured  
✅ SSL/TLS certificates installed  
✅ Automated backups enabled (daily)  
✅ Monitoring and logging enabled  
✅ Health checks configured  
✅ Deployment automation complete  
✅ Production runbook created  

**Estimated Time:** 16 hours (3-5 days)  
**Assignee:** DevOps Engineer + Backend Lead  
**Testing:** Production smoke tests, load testing

---

## SUMMARY & TIMELINE

### Total Implementation

| Phase | Duration | Effort | Priority |
|-------|----------|--------|----------|
| **Phase 0: Security** | 2-3 days | 8-10 hours | **P0 - CRITICAL** |
| **Phase 1: Backend** | 5 days | 22 hours | **P0 - CRITICAL** |
| **Phase 2: Roles** | 5 days | 32 hours | **P0 - CRITICAL** |
| **Phase 3: UI/UX** | 5 days | 28 hours | **P1 - HIGH** |
| **Phase 4: Production** | 3-5 days | 16 hours | **P1 - HIGH** |
| **TOTAL** | **4-5 weeks** | **106-108 hours** | — |

### Resource Requirements

- **Backend Developer**: 3-4 weeks full-time
- **Frontend Developer**: 3-4 weeks full-time
- **DevOps Engineer**: 1 week
- **QA Engineer**: 2 weeks (parallel with dev)

### Success Metrics

| Metric | Current | Target | Achieved? |
|--------|---------|--------|-----------|
| Security Score | 53/100 | 95/100 | ⏳ |
| RBAC Completeness | 78% | 100% | ⏳ |
| API Coverage | 64% | 95% | ⏳ |
| Accessibility | 54% | 85% | ⏳ |
| Database Performance | — | 10-30x faster | ⏳ |
| Mobile Usability | 0% | 90% | ⏳ |

---

## NEXT STEPS

**Week 1 - START IMMEDIATELY:**
1. ✅ Fix all P0 security vulnerabilities (Phase 0)
2. ✅ Fix route mismatches (Phase 1.1)
3. ✅ Create Task API (Phase 1.2)

**Week 2:**
4. ✅ Add pagination (Phase 1.3)
5. ✅ Database optimization (Phase 1.4)
6. ✅ Start SUPERVISOR role completion (Phase 2.1)

**Week 3:**
7. ✅ Complete WORKER and CLIENT roles (Phase 2.2, 2.3)
8. ✅ Begin accessibility fixes (Phase 3.1)

**Week 4:**
9. ✅ Mobile responsiveness (Phase 3.2)
10. ✅ Confirmation dialogs (Phase 3.3)

**Week 5-6:**
11. ✅ Production deployment (Phase 4)
12. ✅ Final testing and go-live

---

## CONCLUSION

This plan provides a **complete roadmap** to transform the Construction ERP from 62% ready to **100% production-ready** in 4-6 weeks.

**Key Priorities:**
1. **Security First** - Eliminate all critical vulnerabilities immediately
2. **Complete Core Features** - Fix API gaps and role implementations
3. **Polish UX** - Make it accessible and mobile-friendly
4. **Deploy Safely** - Proper monitoring, backups, and rollback procedures

**Estimated Total Cost:**
- **106-108 hours** of development work
- **2-3 developers** for 4-6 weeks
- **All issues resolved** and production-ready

This is a **realistic, achievable plan** with clear deliverables and success metrics for each phase.

---

**Document Version:** 1.0  
**Created:** March 10, 2026  
**Owner:** Construction ERP Team  
**Status:** APPROVED FOR IMPLEMENTATION
