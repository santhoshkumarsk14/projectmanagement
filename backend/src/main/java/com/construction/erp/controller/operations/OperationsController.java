package com.construction.erp.controller.operations;

import com.construction.erp.dto.request.AssignSupervisorRequest;
import com.construction.erp.project.dto.ProjectResponse;
import com.construction.erp.dto.response.SystemDashboardResponse;
import com.construction.erp.project.service.ProjectService;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * OPERATIONS_ADMIN Operations
 * System-wide management and supervisor assignment
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class OperationsController {

    private final ProjectService projectService;

    /**
     * Assign supervisor to project
     * OPERATIONS_ADMIN assigns SITE_SUPERVISOR to specific project
     */
    @PostMapping("/projects/{id}/assign-supervisor")
    @RequireCapability(Capability.PROJECT_ASSIGN_RESOURCES)
    public ResponseEntity<ProjectResponse> assignSupervisor(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody AssignSupervisorRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        ProjectResponse updated = projectService.assignSupervisor(
                tenantId, id, request.getSupervisorId());
        return ResponseEntity.ok(updated);
    }

    /**
     * System-wide dashboard for OPERATIONS_ADMIN
     * Overview of all ongoing operations across organization
     */
    @GetMapping("/dashboard/system")
    @RequireCapability(Capability.DASHBOARD_ADMIN_VIEW)
    public ResponseEntity<SystemDashboardResponse> getSystemDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        SystemDashboardResponse dashboard = projectService.getSystemDashboard(tenantId);
        return ResponseEntity.ok(dashboard);
    }

    /**
     * Organization-wide KPIs
     * OPERATIONS_ADMIN monitors operational metrics
     */
    @GetMapping("/kpis/operations")
    @RequireCapability(Capability.DASHBOARD_ADMIN_VIEW)
    public ResponseEntity<com.construction.erp.dto.response.OperationalKPIsResponse> getOperationalKPIs(
            @AuthenticationPrincipal UserPrincipal principal) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        var kpis = projectService.getOperationalKPIs(tenantId);
        return ResponseEntity.ok(kpis);
    }
}
