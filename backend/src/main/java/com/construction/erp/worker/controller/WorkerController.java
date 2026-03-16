package com.construction.erp.worker.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.worker.dto.WorkerRequest;
import com.construction.erp.worker.dto.WorkerResponse;
import com.construction.erp.worker.service.WorkerService;
import com.construction.erp.attendance.dto.AttendanceResponse;
import com.construction.erp.attendance.service.AttendanceService;
import com.construction.erp.payroll.dto.PayslipResponse;
import com.construction.erp.payroll.service.PayrollService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class WorkerController {

    private final WorkerService workerService;
    private final AttendanceService attendanceService;
    private final PayrollService payrollService;

    /**
     * ADMIN/HR ENDPOINTS
     */
    @GetMapping("/admin/workers")
    @RequireCapability(Capability.WORKER_VIEW_FULL)
    public ResponseEntity<List<WorkerResponse>> getAllWorkers() {
        return ResponseEntity.ok(workerService.getAllWorkers(TenantContext.getCurrentTenant()));
    }

    @GetMapping("/admin/workers/{id}")
    @RequireCapability(Capability.WORKER_VIEW_FULL)
    public ResponseEntity<WorkerResponse> getWorkerById(@PathVariable UUID id) {
        return ResponseEntity.ok(workerService.getWorkerById(TenantContext.getCurrentTenant(), id));
    }

    @PostMapping("/admin/workers")
    @RequireCapability(Capability.WORKER_PROFILE_CREATE)
    public ResponseEntity<WorkerResponse> createWorker(@Valid @RequestBody WorkerRequest workerRequest) {
        return ResponseEntity.ok(workerService.createWorker(TenantContext.getCurrentTenant(), workerRequest));
    }

    @PutMapping("/admin/workers/{id}")
    @RequireCapability(Capability.WORKER_PROFILE_EDIT)
    public ResponseEntity<WorkerResponse> updateWorker(@PathVariable UUID id,
            @Valid @RequestBody WorkerRequest workerRequest) {
        return ResponseEntity.ok(workerService.updateWorker(TenantContext.getCurrentTenant(), id, workerRequest));
    }

    @DeleteMapping("/admin/workers/{id}")
    @RequireCapability(Capability.WORKER_DEACTIVATE)
    public ResponseEntity<Void> deleteWorker(@PathVariable UUID id) {
        workerService.deleteWorker(id, TenantContext.getCurrentTenant());
        return ResponseEntity.noContent().build();
    }

    /**
     * WORKER SELF-SERVICE ENDPOINTS
     */

    /**
     * Worker views their current attendance status for today
     */
    @GetMapping("/worker/attendance/status")
    @RequireCapability(Capability.WORKER_VIEW_SELF)
    public ResponseEntity<java.util.Map<String, Object>> getAttendanceStatus() {
        UUID tenantId = TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return ResponseEntity.ok(attendanceService.getWorkerAttendanceStatus(tenantId, principal.getId()));
    }

    /**
     * Worker views their own tasks/assignments
     */
    @GetMapping("/worker/tasks")
    @RequireCapability(Capability.WORKER_VIEW_SELF)
    public ResponseEntity<WorkerResponse> getMyTasks() {
        UUID tenantId = TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Worker sees their own profile and current assignment
        return ResponseEntity.ok(workerService.getWorkerById(principal.getId(), tenantId));
    }

    /**
     * Worker checks in for attendance
     */
    @PostMapping("/worker/attendance/check-in")
    @RequireCapability(Capability.WORKER_VIEW_SELF)
    public ResponseEntity<AttendanceResponse> checkIn() {
        UUID tenantId = TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return ResponseEntity.ok(attendanceService.checkIn(tenantId, principal.getId()));
    }

    /**
     * Worker checks out for attendance
     */
    @PostMapping("/worker/attendance/check-out")
    @RequireCapability(Capability.WORKER_VIEW_SELF)
    public ResponseEntity<AttendanceResponse> checkOut() {
        UUID tenantId = TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return ResponseEntity.ok(attendanceService.checkOut(tenantId, principal.getId()));
    }

    /**
     * Worker views their payslip
     */
    @GetMapping("/worker/payslip")
    @RequireCapability(Capability.WORKER_VIEW_SELF)
    public ResponseEntity<List<PayslipResponse>> getMyPayslips() {
        UUID tenantId = TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return ResponseEntity.ok(payrollService.getPayslipsByWorker(tenantId, principal.getId()));
    }
}
