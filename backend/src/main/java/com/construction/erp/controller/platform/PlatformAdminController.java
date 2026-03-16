package com.construction.erp.controller.platform;

import com.construction.erp.dto.response.PlatformHealthResponse;
import com.construction.erp.dto.response.TenantUsageResponse;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.service.PlatformAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * SUPER_ADMIN Platform Management
 * Multi-tenant platform administration and health monitoring
 */
@RestController
@RequestMapping("/api/platform")
@RequiredArgsConstructor
public class PlatformAdminController {

    private final PlatformAdminService platformAdminService;

    /**
     * Get tenant usage metrics
     * SUPER_ADMIN monitors tenant resource consumption
     */
    @GetMapping("/tenants/{id}/usage")
    @RequireCapability(Capability.TENANT_VIEW_ANALYTICS)
    public ResponseEntity<TenantUsageResponse> getTenantUsage(@PathVariable UUID id) {
        TenantUsageResponse usage = platformAdminService.getTenantUsage(id);
        return ResponseEntity.ok(usage);
    }

    /**
     * Platform health check
     * SUPER_ADMIN monitors system health across all services
     */
    @GetMapping("/health")
    @RequireCapability(Capability.TENANT_VIEW_ANALYTICS)
    public ResponseEntity<PlatformHealthResponse> getPlatformHealth() {
        PlatformHealthResponse health = platformAdminService.getPlatformHealth();
        return ResponseEntity.ok(health);
    }

    /**
     * Delete/deactivate tenant
     * SUPER_ADMIN soft-deletes tenant and archives data
     */
    @DeleteMapping("/tenants/{id}")
    @RequireCapability(Capability.TENANT_SUSPEND)
    public ResponseEntity<Void> deleteTenant(@PathVariable UUID id) {
        platformAdminService.deleteTenant(id);
        return ResponseEntity.noContent().build();
    }
}
