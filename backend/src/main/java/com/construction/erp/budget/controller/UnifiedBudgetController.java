package com.construction.erp.budget.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.budget.dto.BudgetRequest;
import com.construction.erp.budget.dto.BudgetResponse;
import com.construction.erp.budget.service.BudgetService;
import com.construction.erp.security.TenantContext;
import com.construction.erp.security.annotation.RequireCapability;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Unified Budget Controller
 * Provides /api/budgets endpoints that the frontend calls.
 * Delegates to BudgetService (same service used by owner/manager/accountant controllers).
 */
@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class UnifiedBudgetController {

    private final BudgetService budgetService;

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<List<BudgetResponse>> getBudgetsByProject(@PathVariable UUID projectId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getBudgetsByProject(projectId, tenantId));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<BudgetResponse> getBudgetById(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getBudgetById(tenantId, id));
    }

    @PostMapping
    @RequireCapability(Capability.BUDGET_REQUEST_CREATE)
    public ResponseEntity<BudgetResponse> createBudget(@Valid @RequestBody BudgetRequest budgetRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.createBudget(tenantId, budgetRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.BUDGET_REQUEST_CREATE)
    public ResponseEntity<BudgetResponse> updateBudget(
            @PathVariable UUID id,
            @Valid @RequestBody BudgetRequest budgetRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.updateBudget(tenantId, id, budgetRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.BUDGET_REQUEST_CREATE)
    public ResponseEntity<Void> deleteBudget(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        budgetService.deleteBudget(tenantId, id);
        return ResponseEntity.noContent().build();
    }
}
