package com.construction.erp.milestone.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.milestone.dto.MilestoneRequest;
import com.construction.erp.milestone.dto.MilestoneResponse;
import com.construction.erp.milestone.dto.MilestoneUpdateRequest;
import com.construction.erp.milestone.service.MilestoneService;
import com.construction.erp.security.annotation.RequireCapability;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Milestone Management Controller
 * PROJECT_MANAGER creates and manages project milestones
 */
@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
public class MilestoneController {

    private final MilestoneService milestoneService;

    /**
     * Create a new milestone for a project
     */
    @PostMapping("/projects/{projectId}/milestones")
    @RequireCapability(value = Capability.MILESTONE_CREATE, resourceId = "projectId", resourceType = "PROJECT")
    public ResponseEntity<MilestoneResponse> createMilestone(
            @PathVariable("projectId") UUID projectId,
            @Valid @RequestBody MilestoneRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(milestoneService.createMilestone(tenantId, projectId, request));
    }

    /**
     * Update an existing milestone
     */
    @PutMapping("/milestones/{id}")
    @RequireCapability(value = Capability.MILESTONE_UPDATE, resourceId = "id", resourceType = "MILESTONE")
    public ResponseEntity<MilestoneResponse> updateMilestone(
            @PathVariable("id") UUID id,
            @Valid @RequestBody MilestoneUpdateRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(milestoneService.updateMilestone(tenantId, id, request));
    }

    /**
     * Get all milestones for a project
     */
    @GetMapping("/projects/{projectId}/milestones")
    @RequireCapability(value = Capability.MILESTONE_VIEW, resourceId = "projectId", resourceType = "PROJECT")
    public ResponseEntity<List<MilestoneResponse>> getMilestonesByProject(
            @PathVariable("projectId") UUID projectId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(milestoneService.getMilestonesByProject(tenantId, projectId));
    }

    /**
     * Get milestone by ID
     */
    @GetMapping("/milestones/{id}")
    @RequireCapability(value = Capability.MILESTONE_VIEW, resourceId = "id", resourceType = "MILESTONE")
    public ResponseEntity<MilestoneResponse> getMilestoneById(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(milestoneService.getMilestoneById(tenantId, id));
    }

    /**
     * Delete milestone
     */
    @DeleteMapping("/milestones/{id}")
    @RequireCapability(value = Capability.MILESTONE_DELETE, resourceId = "id", resourceType = "MILESTONE")
    public ResponseEntity<Void> deleteMilestone(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        milestoneService.deleteMilestone(tenantId, id);
        return ResponseEntity.noContent().build();
    }
}
