package com.construction.erp.project.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.project.dto.ProjectRequest;
import com.construction.erp.project.dto.ProjectResponse;
import com.construction.erp.project.enums.ProjectStatus;
import com.construction.erp.project.service.ProjectService;
import com.construction.erp.security.TenantContext;
import com.construction.erp.security.annotation.RequireCapability;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Unified Project Controller
 * Provides role-agnostic /api/projects endpoints that the frontend calls.
 * Determines the user's role from JWT and delegates accordingly.
 */
@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class UnifiedProjectController {

    private final ProjectService projectService;

    @GetMapping
    @RequireCapability(Capability.PROJECT_VIEW)
    public ResponseEntity<Page<ProjectResponse>> getAllProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) String search) {

        UUID tenantId = TenantContext.getCurrentTenant();
        String role = extractRole();
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(projectService.getAllProjects(tenantId, role, pageable, status, search));
    }

    @GetMapping("/all")
    @RequireCapability(Capability.PROJECT_VIEW)
    public ResponseEntity<List<ProjectResponse>> getAllProjectsList() {
        UUID tenantId = TenantContext.getCurrentTenant();
        String role = extractRole();
        return ResponseEntity.ok(projectService.getAllProjectsList(tenantId, role));
    }

    @GetMapping("/status/{status}")
    @RequireCapability(Capability.PROJECT_VIEW)
    public ResponseEntity<List<ProjectResponse>> getProjectsByStatus(@PathVariable ProjectStatus status) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.getProjectsByStatus(tenantId, status));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.PROJECT_VIEW)
    public ResponseEntity<ProjectResponse> getProjectById(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.getProjectById(tenantId, id));
    }

    @PostMapping
    @RequireCapability(Capability.PROJECT_CREATE)
    public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody ProjectRequest projectRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.createProject(tenantId, projectRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.PROJECT_UPDATE)
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable UUID id,
            @Valid @RequestBody ProjectRequest projectRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.updateProject(tenantId, id, projectRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.PROJECT_CLOSE)
    public ResponseEntity<Void> deleteProject(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        projectService.deleteProject(tenantId, id);
        return ResponseEntity.noContent().build();
    }

    private String extractRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "WORKER";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring(5))
                .findFirst()
                .orElse("WORKER");
    }
}
