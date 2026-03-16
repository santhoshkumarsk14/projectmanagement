package com.construction.erp.project.controller;

import com.construction.erp.project.dto.ProjectRejectionRequest;
import com.construction.erp.project.dto.ProjectResponse;
import com.construction.erp.project.enums.ProjectStatus;
import com.construction.erp.project.service.ProjectService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;

/**
 * REST Controller for Project Management
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class ProjectController {

    private final ProjectService projectService;

    /**
     * OWNER ENDPOINTS (Strategic)
     */
    @GetMapping("/owner/projects")
    @RequireCapability(Capability.PROJECT_VIEW_STRATEGIC)
    public ResponseEntity<Page<ProjectResponse>> getOwnerProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) String search) {

        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(projectService.getAllProjects(tenantId, "OWNER", pageable, status, search));
    }

    @GetMapping("/owner/projects/all")
    @RequireCapability(Capability.PROJECT_VIEW_STRATEGIC)
    public ResponseEntity<List<ProjectResponse>> getAllOwnerProjectsList() {
        return ResponseEntity.ok(projectService
                .getAllProjectsList(com.construction.erp.security.TenantContext.getCurrentTenant(), "OWNER"));
    }

    @GetMapping("/owner/projects/{id}")
    @RequireCapability(value = Capability.PROJECT_VIEW_STRATEGIC, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> getOwnerProjectById(@PathVariable("id") UUID id) {
        return ResponseEntity
                .ok(projectService.getProjectById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    /**
     * MANAGER ENDPOINTS (Operational)
     */
    @GetMapping("/manager/projects")
    @RequireCapability(Capability.PROJECT_VIEW_OPERATIONAL)
    public ResponseEntity<Page<ProjectResponse>> getManagerProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) String search) {

        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(projectService.getAllProjects(tenantId, "MANAGER", pageable, status, search));
    }

    @GetMapping("/manager/projects/{id}")
    @RequireCapability(value = Capability.PROJECT_VIEW_OPERATIONAL, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> getManagerProjectById(@PathVariable("id") UUID id) {
        return ResponseEntity
                .ok(projectService.getProjectById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    /**
     * ADMIN ENDPOINTS (Mutations)
     */
    @DeleteMapping("/admin/projects/{id}")
    @RequireCapability(value = Capability.PROJECT_CLOSE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<Void> deleteProject(@PathVariable("id") UUID id) {
        projectService.deleteProject(com.construction.erp.security.TenantContext.getCurrentTenant(), id);
        return ResponseEntity.noContent().build();
    }

    /**
     * WORKFLOW ENDPOINTS
     */

    // OWNER: Approve Project (DRAFT → APPROVED)
    @PostMapping("/owner/projects/{id}/approve")
    @RequireCapability(value = Capability.PROJECT_APPROVE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> approveProject(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(projectService.approveProject(tenantId, id, principal.getId()));
    }

    // OWNER: Reject Project (DRAFT → REJECTED)
    @PostMapping("/owner/projects/{id}/reject")
    @RequireCapability(value = Capability.PROJECT_APPROVE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> rejectProject(
            @PathVariable("id") UUID id,
            @RequestBody ProjectRejectionRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(projectService.rejectProject(tenantId, id, request.getReason(), principal.getId()));
    }

    // MANAGER: Activate Project (APPROVED → ACTIVE)
    @PostMapping("/manager/projects/{id}/activate")
    @RequireCapability(value = Capability.PROJECT_VIEW_OPERATIONAL, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> activateProject(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(projectService.activateProject(tenantId, id, principal.getId()));
    }
}
