package com.construction.erp.admin.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.project.dto.ProjectRequest;
import com.construction.erp.project.dto.ProjectResponse;
import com.construction.erp.project.enums.ProjectStatus;
import com.construction.erp.project.service.ProjectService;
import com.construction.erp.security.annotation.RequireCapability;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * ORG_ADMIN Project Endpoints
 * Authority: Project setup and configuration (no approval authority)
 */
@RestController
@RequestMapping("/api/admin/projects")
@RequiredArgsConstructor
public class AdminProjectController {

    private final ProjectService projectService;

    @GetMapping
    @RequireCapability(Capability.USER_CREATE) // ORG_ADMIN capability marker
    public ResponseEntity<Page<ProjectResponse>> getAllProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) String search) {

        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(projectService.getAllProjects(tenantId, "ADMIN", pageable, status, search));
    }

    @GetMapping("/all")
    @RequireCapability(Capability.USER_CREATE)
    public ResponseEntity<List<ProjectResponse>> getAllProjectsList() {
        return ResponseEntity.ok(projectService
                .getAllProjectsList(com.construction.erp.security.TenantContext.getCurrentTenant(), "ADMIN"));
    }

    @GetMapping("/{id}")
    @RequireCapability(value = Capability.PROJECT_UPDATE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> getProjectById(@PathVariable("id") UUID id) {
        return ResponseEntity
                .ok(projectService.getProjectById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    @PostMapping
    @RequireCapability(Capability.PROJECT_CREATE)
    public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody ProjectRequest projectRequest) {
        return ResponseEntity.ok(projectService
                .createProject(com.construction.erp.security.TenantContext.getCurrentTenant(), projectRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(value = Capability.PROJECT_UPDATE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable("id") UUID id,
            @Valid @RequestBody ProjectRequest projectRequest) {
        return ResponseEntity.ok(projectService
                .updateProject(com.construction.erp.security.TenantContext.getCurrentTenant(), id, projectRequest));
    }

    @PostMapping("/{id}/assign-pm")
    @RequireCapability(value = Capability.PROJECT_ASSIGN_PM, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> assignProjectManager(
            @PathVariable("id") UUID id,
            @RequestParam("pmId") UUID pmId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.assignProjectManager(tenantId, id, pmId));
    }

    @PostMapping("/{id}/pause")
    @RequireCapability(value = Capability.PROJECT_PAUSE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> pauseProject(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.pauseProject(tenantId, id));
    }

    @PostMapping("/{id}/resume")
    @RequireCapability(value = Capability.PROJECT_PAUSE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> resumeProject(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.resumeProject(tenantId, id));
    }

    @PostMapping("/{id}/close")
    @RequireCapability(value = Capability.PROJECT_CLOSE, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> closeProject(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.closeProject(tenantId, id));
    }
}
