package com.construction.erp.billing.controller;

import com.construction.erp.billing.dto.AllowanceRequest;
import com.construction.erp.billing.entity.Allowance;
import com.construction.erp.billing.service.AllowanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/allowances")
@RequiredArgsConstructor
public class AllowanceController {

    private final AllowanceService allowanceService;

    @GetMapping
    @RequireCapability(Capability.ALLOWANCE_VIEW)
    public ResponseEntity<List<Allowance>> getAll() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(allowanceService.getAllAllowances(tenantId));
    }

    @PostMapping
    @RequireCapability(Capability.ALLOWANCE_CREATE)
    public ResponseEntity<Allowance> create(@Valid @RequestBody AllowanceRequest allowanceRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(allowanceService.createAllowance(tenantId, allowanceRequest));
    }
}
