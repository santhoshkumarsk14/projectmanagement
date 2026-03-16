package com.construction.erp.subcontractor.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.subcontractor.dto.BidRequest;
import com.construction.erp.subcontractor.dto.BidResponse;
import com.construction.erp.subcontractor.enums.BidStatus;
import com.construction.erp.subcontractor.service.BidService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST Controller for Bid Management
 */
@RestController
@RequestMapping("/api/bids")
@RequiredArgsConstructor
public class BidController {

    private final BidService bidService;

    @PostMapping
    @RequireCapability(Capability.BID_CREATE)
    public ResponseEntity<BidResponse> createBid(@Valid @RequestBody BidRequest bidRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.createBid(bidRequest, tenantId));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.BID_VIEW)
    public ResponseEntity<BidResponse> getBidById(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.getBidById(id, tenantId));
    }

    @GetMapping
    @RequireCapability(Capability.BID_VIEW)
    public ResponseEntity<List<BidResponse>> getAllBids() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.getAllBids(tenantId));
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.BID_VIEW)
    public ResponseEntity<List<BidResponse>> getBidsByProject(@PathVariable UUID projectId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.getBidsByProject(projectId, tenantId));
    }

    @GetMapping("/subcontractor/{subcontractorId}")
    @RequireCapability(Capability.BID_VIEW)
    public ResponseEntity<List<BidResponse>> getBidsBySubcontractor(@PathVariable UUID subcontractorId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.getBidsBySubcontractor(subcontractorId, tenantId));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.BID_UPDATE)
    public ResponseEntity<BidResponse> updateBid(
            @PathVariable UUID id,
            @Valid @RequestBody BidRequest bidRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.createBid(bidRequest, tenantId));
    }

    @PutMapping("/{id}/status")
    @RequireCapability(Capability.BID_UPDATE)
    public ResponseEntity<BidResponse> updateBidStatus(
            @PathVariable UUID id,
            @RequestParam BidStatus status) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.updateBidStatus(id, status, tenantId));
    }

    @PostMapping("/{id}/accept")
    @RequireCapability(Capability.BID_UPDATE)
    public ResponseEntity<BidResponse> acceptBid(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.acceptBid(id, tenantId));
    }

    @PostMapping("/{id}/reject")
    @RequireCapability(Capability.BID_UPDATE)
    public ResponseEntity<BidResponse> rejectBid(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(bidService.rejectBid(id, tenantId));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.BID_DELETE)
    public ResponseEntity<Void> deleteBid(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        bidService.deleteBid(id, tenantId);
        return ResponseEntity.noContent().build();
    }
}
