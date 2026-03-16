package com.construction.erp.inventory.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.inventory.entity.InventoryClaim;
import com.construction.erp.inventory.service.InventoryClaimService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/inventory/claims")
@RequiredArgsConstructor
public class InventoryClaimController {

    private final InventoryClaimService claimService;

    @GetMapping
    @RequireCapability(Capability.INVENTORY_CLAIM_VIEW)
    public ResponseEntity<List<InventoryClaim>> getClaims() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(claimService.getClaimsByTenant(tenantId));
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.INVENTORY_CLAIM_VIEW)
    public ResponseEntity<List<InventoryClaim>> getClaimsByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(claimService.getClaimsByProject(projectId));
    }

    @PostMapping
    @RequireCapability(Capability.INVENTORY_CLAIM_CREATE)
    public ResponseEntity<InventoryClaim> createClaim(
            @RequestBody Map<String, Object> payload) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID projectId = UUID.fromString((String) payload.get("projectId"));
        UUID requesterId = UUID.fromString((String) payload.get("requesterId"));
        String items = (String) payload.get("items"); // JSON string
        String notes = (String) payload.get("notes");

        return ResponseEntity.ok(claimService.createClaim(tenantId, projectId, requesterId, items, notes));
    }

    @PutMapping("/{id}/status")
    @RequireCapability(Capability.INVENTORY_CLAIM_APPROVE)
    public ResponseEntity<InventoryClaim> updateClaimStatus(
            @PathVariable UUID id,
            @RequestParam InventoryClaim.ClaimStatus status) {
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal)
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(claimService.updateClaimStatus(id, status, principal.getId()));
    }
}
