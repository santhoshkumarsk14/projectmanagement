package com.construction.erp.inventory.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.inventory.dto.InventoryRequest;
import com.construction.erp.inventory.dto.InventoryResponse;
import com.construction.erp.inventory.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST Controller for Inventory Management
 */
@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    @RequireCapability(Capability.INVENTORY_VIEW)
    public ResponseEntity<List<InventoryResponse>> getAllInventory() {
        return ResponseEntity
                .ok(inventoryService.getAllInventory(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.INVENTORY_VIEW)
    public ResponseEntity<List<InventoryResponse>> getInventoryByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(inventoryService.getInventoryByProject(projectId,
                com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/low-stock")
    @RequireCapability(Capability.INVENTORY_VIEW)
    public ResponseEntity<List<InventoryResponse>> getLowStockItems() {
        return ResponseEntity
                .ok(inventoryService.getLowStockItems(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.INVENTORY_VIEW)
    public ResponseEntity<InventoryResponse> getInventoryById(@PathVariable UUID id) {
        return ResponseEntity.ok(
                inventoryService.getInventoryById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    @GetMapping("/qr/{qrCode}")
    @RequireCapability(Capability.INVENTORY_VIEW)
    public ResponseEntity<InventoryResponse> getInventoryByQrCode(@PathVariable String qrCode) {
        return ResponseEntity.ok(inventoryService.getInventoryByQrCode(qrCode,
                com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @PostMapping
    @RequireCapability(Capability.INVENTORY_CREATE)
    public ResponseEntity<InventoryResponse> createInventory(@Valid @RequestBody InventoryRequest inventoryRequest) {
        return ResponseEntity.ok(inventoryService
                .createInventory(com.construction.erp.security.TenantContext.getCurrentTenant(), inventoryRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.INVENTORY_UPDATE)
    public ResponseEntity<InventoryResponse> updateInventory(
            @PathVariable UUID id,
            @Valid @RequestBody InventoryRequest inventoryRequest) {
        return ResponseEntity.ok(inventoryService
                .updateInventory(com.construction.erp.security.TenantContext.getCurrentTenant(), id, inventoryRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.INVENTORY_DELETE)
    public ResponseEntity<Void> deleteInventory(@PathVariable UUID id) {
        inventoryService.deleteInventory(com.construction.erp.security.TenantContext.getCurrentTenant(), id);
        return ResponseEntity.noContent().build();
    }
}
