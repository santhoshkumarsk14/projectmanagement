package com.construction.erp.auth.controller;

import com.construction.erp.auth.dto.CreateRoleRequest;
import com.construction.erp.auth.dto.PermissionDto;
import com.construction.erp.auth.dto.RoleDto;
import com.construction.erp.auth.service.RoleManagementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleManagementService roleService;

    @GetMapping
    @RequireCapability(Capability.SETTINGS_READ)
    public ResponseEntity<List<RoleDto>> getAllRoles() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(roleService.getAllRoles(tenantId));
    }

    @GetMapping("/permissions")
    @RequireCapability(Capability.SETTINGS_READ)
    public ResponseEntity<List<PermissionDto>> getAllPermissions() {
        return ResponseEntity.ok(roleService.getAllPermissions());
    }

    @PostMapping
    @RequireCapability(Capability.SETTINGS_UPDATE)
    public ResponseEntity<RoleDto> createRole(@Valid @RequestBody CreateRoleRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        RoleDto createdRole = roleService.createRole(tenantId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdRole);
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.SETTINGS_UPDATE)
    public ResponseEntity<RoleDto> updateRole(
            @PathVariable UUID id,
            @Valid @RequestBody CreateRoleRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(roleService.updateRole(tenantId, id, request));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.SETTINGS_UPDATE)
    public ResponseEntity<Void> deleteRole(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        roleService.deleteRole(tenantId, id);
        return ResponseEntity.noContent().build();
    }
}
