package com.construction.erp.site.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.site.dto.SiteTaskResponse;
import com.construction.erp.site.dto.TasksByDateRequest;
import com.construction.erp.site.service.SiteTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * REST Controller for Site Tasks with additional endpoints
 */
@RestController
@RequestMapping("/api/site-tasks")
@RequiredArgsConstructor
public class SiteTasksController {

    private final SiteTaskService siteTaskService;

    /**
     * Get tasks for a specific date
     * Endpoint: GET /api/site-tasks/date/{date}
     */
    @GetMapping("/date/{date}")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<List<SiteTaskResponse>> getTasksByDate(@PathVariable LocalDate date) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.getTasksByDate(date, tenantId));
    }

    /**
     * Get tasks by date with optional filters (project, status, assigned team)
     * Endpoint: GET /api/site-tasks/date/{date}/filter
     */
    @GetMapping("/date/{date}/filter")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<List<SiteTaskResponse>> getTasksByDateWithFilters(
            @PathVariable LocalDate date,
            @RequestParam(required = false) String projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String assignedTeam) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();

        TasksByDateRequest requestDto = TasksByDateRequest.builder()
                .date(date)
                .build();

        if (projectId != null && !projectId.isEmpty()) {
            try {
                requestDto.setProjectId(java.util.UUID.fromString(projectId));
            } catch (IllegalArgumentException e) {
                // Ignore invalid UUID format
            }
        }
        if (status != null && !status.isEmpty()) {
            requestDto.setStatus(status);
        }
        if (assignedTeam != null && !assignedTeam.isEmpty()) {
            requestDto.setAssignedTeam(assignedTeam);
        }

        return ResponseEntity.ok(siteTaskService.getTasksByDateWithFilters(requestDto, tenantId));
    }
}
