package com.construction.erp.controller.hr;

import com.construction.erp.dto.response.AttendanceAuditResponse;
import com.construction.erp.dto.response.DocumentExpiryResponse;
import com.construction.erp.dto.response.PerformanceReviewResponse;
import com.construction.erp.dto.response.WorkerReportResponse;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.security.UserPrincipal;
import com.construction.erp.payroll.service.PayrollService;
import com.construction.erp.attendance.service.AttendanceService;
import com.construction.erp.worker.service.WorkerService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * HR_MANAGER Analytics and Advanced Operations
 * Handles workforce analytics, payroll processing, performance tracking
 */
@RestController
@RequestMapping("/api/hr")
@RequiredArgsConstructor
public class HRAnalyticsController {

    private final AttendanceService attendanceService;
    private final WorkerService workerService;
    private final PayrollService payrollService;

    /**
     * Attendance audit with anomaly detection
     * HR_MANAGER reviews attendance patterns, late arrivals, early departures, absences
     */
    @GetMapping("/attendance/audit")
    @RequireCapability(Capability.ATTENDANCE_VIEW)
    public ResponseEntity<List<AttendanceAuditResponse>> getAttendanceAudit(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) UUID projectId) {
        
        List<AttendanceAuditResponse> audit = attendanceService.getAttendanceAudit(
                com.construction.erp.security.TenantContext.getCurrentTenant(), startDate, endDate, projectId);
        return ResponseEntity.ok(audit);
    }

    /**
     * Bulk payroll processing
     * HR_MANAGER processes monthly payroll for all workers
     */
    @PostMapping("/payroll/process")
    @RequireCapability(Capability.PAYROLL_MANAGE)
    public ResponseEntity<Void> processPayroll(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam int month,
            @RequestParam int year) {
        
        payrollService.processBulkPayroll(com.construction.erp.security.TenantContext.getCurrentTenant(), month, year);
        return ResponseEntity.ok().build();
    }

    /**
     * Performance reviews
     * HR_MANAGER tracks worker performance across projects
     */
    @GetMapping("/performance-reviews")
    @RequireCapability(Capability.WORKER_VIEW)
    public ResponseEntity<List<PerformanceReviewResponse>> getPerformanceReviews(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID workerId,
            @RequestParam(required = false) UUID projectId) {
        
        List<PerformanceReviewResponse> reviews = workerService.getPerformanceReviews(
                com.construction.erp.security.TenantContext.getCurrentTenant(), workerId, projectId);
        return ResponseEntity.ok(reviews);
    }

    /**
     * Document expiry tracking
     * HR_MANAGER monitors expiring certifications, licenses, medical clearances
     */
    @GetMapping("/documents/expiry")
    @RequireCapability(Capability.WORKER_VIEW)
    public ResponseEntity<List<DocumentExpiryResponse>> getExpiringDocuments(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "30") int daysAhead) {
        
        List<DocumentExpiryResponse> expiring = workerService.getExpiringDocuments(
                com.construction.erp.security.TenantContext.getCurrentTenant(), daysAhead);
        return ResponseEntity.ok(expiring);
    }

    /**
     * Workforce analytics
     * HR_MANAGER views comprehensive worker reports: headcount, turnover, utilization
     */
    @GetMapping("/workers/reports")
    @RequireCapability(Capability.WORKER_VIEW)
    public ResponseEntity<WorkerReportResponse> getWorkerReports(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        WorkerReportResponse report = workerService.getWorkerReport(
                com.construction.erp.security.TenantContext.getCurrentTenant(), startDate, endDate);
        return ResponseEntity.ok(report);
    }
}
