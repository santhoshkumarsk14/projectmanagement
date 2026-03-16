package com.construction.erp.billing.controller;

import com.construction.erp.billing.dto.BillingRequest;
import com.construction.erp.billing.dto.BillingResponse;
import com.construction.erp.billing.dto.ProjectProfitabilityResponse;
import com.construction.erp.billing.service.BillingService;
import com.construction.erp.billing.service.ProjectCostingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {

    private final BillingService billingService;
    private final ProjectCostingService projectCostingService;
    private final com.construction.erp.auth.repository.UserRepository userRepository;

    private UUID getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @PostMapping("/generate")
    @RequireCapability(Capability.INVOICE_CREATE)
    public ResponseEntity<BillingResponse> generate(
            Principal principal,
            @jakarta.validation.Valid @RequestBody BillingRequest billingRequest) {
        return ResponseEntity
                .ok(billingService.generateBilling(com.construction.erp.security.TenantContext.getCurrentTenant(),
                        getUserId(principal), billingRequest));
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.INVOICE_VIEW_SUMMARY)
    public ResponseEntity<List<BillingResponse>> getByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(billingService.getProjectBillings(projectId));
    }

    @GetMapping("/profitability/{projectId}")
    @RequireCapability(Capability.REPORT_VIEW_PROFITABILITY)
    public ResponseEntity<ProjectProfitabilityResponse> getProfitability(@PathVariable UUID projectId) {
        return ResponseEntity.ok(projectCostingService
                .getProjectProfitability(com.construction.erp.security.TenantContext.getCurrentTenant(), projectId));
    }
}
