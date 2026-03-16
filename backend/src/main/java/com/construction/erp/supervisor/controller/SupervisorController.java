package com.construction.erp.supervisor.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.dailylog.dto.DailyLogRequest;
import com.construction.erp.dailylog.dto.DailyLogResponse;
import com.construction.erp.dailylog.service.DailyLogService;
import com.construction.erp.project.dto.ProjectResponse;
import com.construction.erp.project.service.ProjectService;
import com.construction.erp.worker.dto.WorkerResponse;
import com.construction.erp.worker.service.WorkerService;
import com.construction.erp.security.annotation.RequireCapability;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * SITE_SUPERVISOR Controller
 * Field operations - daily logs, worker management, project visibility
 */
@RestController
@RequestMapping("/api/supervisor")
@RequiredArgsConstructor
public class SupervisorController {

    private final ProjectService projectService;
    private final WorkerService workerService;
    private final DailyLogService dailyLogService;

    /**
     * Get supervisor's assigned project
     * Supervisor sees only their assigned project
     */
    @GetMapping("/project")
    @RequireCapability(Capability.PROJECT_VIEW_OPERATIONAL)
    public ResponseEntity<ProjectResponse> getAssignedProject() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Get project where this employee is assigned as supervisor
        ProjectResponse project = projectService.getProjectBySupervisor(tenantId, principal.getId());
        return ResponseEntity.ok(project);
    }

    /**
     * Get workers on supervisor's project
     */
    @GetMapping("/workers")
    @RequireCapability(Capability.WORKER_VIEW_OPERATIONAL)
    public ResponseEntity<List<WorkerResponse>> getProjectWorkers() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Get workers on supervisor's project
        List<WorkerResponse> workers = workerService.getWorkersBySupervisor(tenantId, principal.getId());
        return ResponseEntity.ok(workers);
    }

    /**
     * Create daily log entry
     * Supervisor records daily site activities
     */
    @PostMapping("/daily-log")
    @RequireCapability(Capability.DAILY_LOG_UPLOAD)
    public ResponseEntity<DailyLogResponse> createDailyLog(@Valid @RequestBody DailyLogRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Get supervisor's project first
        ProjectResponse project = projectService.getProjectBySupervisor(tenantId, principal.getId());
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(dailyLogService.createDailyLog(tenantId, project.getId(), principal.getId(), request));
    }

    /**
     * Get daily logs for supervisor's project
     */
    @GetMapping("/daily-logs")
    @RequireCapability(Capability.DAILY_LOG_UPLOAD)
    public ResponseEntity<List<DailyLogResponse>> getDailyLogs() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return ResponseEntity.ok(dailyLogService.getDailyLogsBySupervisor(tenantId, principal.getId()));
    }
}
