package com.construction.erp.organization.controller;

import com.construction.erp.organization.dto.OrganizationRequest;
import com.construction.erp.organization.dto.OrganizationResponse;
import com.construction.erp.organization.service.OrganizationService;
import jakarta.validation.Valid;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST Controller for Organization Management
 */
@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    @PostMapping
    @RequireCapability(Capability.ORGANIZATION_MANAGE)
    public ResponseEntity<OrganizationResponse> createOrganization(
            @Valid @RequestBody OrganizationRequest organizationRequest) {
        return ResponseEntity.ok(organizationService.createOrganization(organizationRequest));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.ORGANIZATION_VIEW)
    public ResponseEntity<OrganizationResponse> getOrganizationById(@PathVariable UUID id) {
        // Enforce tenant isolation for non-SUPER_ADMIN
        UUID currentTenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        if (currentTenantId != null && !currentTenantId.equals(id)) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(organizationService.getOrganizationById(id));
    }

    @GetMapping
    @RequireCapability(Capability.ORGANIZATION_MANAGE)
    public ResponseEntity<List<OrganizationResponse>> getAllOrganizations() {
        return ResponseEntity.ok(organizationService.getAllOrganizations());
    }

    @GetMapping("/current")
    @RequireCapability(Capability.ORGANIZATION_VIEW)
    public ResponseEntity<OrganizationResponse> getCurrentOrganization() {
        return ResponseEntity.ok(organizationService
                .getOrganizationById(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.ORGANIZATION_MANAGE)
    public ResponseEntity<OrganizationResponse> updateOrganization(
            @PathVariable UUID id,
            @Valid @RequestBody OrganizationRequest organizationRequest) {
        // Enforce tenant isolation
        UUID currentTenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        if (currentTenantId != null && !currentTenantId.equals(id)) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(organizationService.updateOrganization(id, organizationRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.ORGANIZATION_MANAGE)
    public ResponseEntity<Void> deleteOrganization(@PathVariable UUID id) {
        organizationService.deleteOrganization(id);
        return ResponseEntity.noContent().build();
    }
}
