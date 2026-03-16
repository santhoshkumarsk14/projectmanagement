package com.construction.erp.budget.controller;

import com.construction.erp.budget.dto.BudgetRequest;
import com.construction.erp.budget.dto.BudgetResponse;
import com.construction.erp.budget.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.UUID;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;

/**
 * REST Controller for Budget Management
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    /**
     * OWNER ENDPOINTS
     */
    @GetMapping("/owner/budgets/project/{projectId}")
    @RequireCapability(Capability.BUDGET_VIEW_SUMMARY)
    public ResponseEntity<List<BudgetResponse>> getOwnerBudgetsByProject(@PathVariable("projectId") UUID projectId) {
        return ResponseEntity.ok(budgetService.getBudgetsByProject(projectId,
                com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/owner/budgets/{id}")
    @RequireCapability(value = Capability.BUDGET_VIEW_SUMMARY, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> getOwnerBudgetById(@PathVariable("id") UUID id) {
        return ResponseEntity
                .ok(budgetService.getBudgetById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    /**
     * MANAGER ENDPOINTS
     */
    @GetMapping("/manager/budgets/project/{projectId}")
    @RequireCapability(Capability.BUDGET_VIEW_INTERNAL)
    public ResponseEntity<List<BudgetResponse>> getManagerBudgetsByProject(@PathVariable("projectId") UUID projectId) {
        return ResponseEntity.ok(budgetService.getBudgetsByProject(projectId,
                com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/manager/budgets/{id}")
    @RequireCapability(value = Capability.BUDGET_VIEW_INTERNAL, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> getManagerBudgetById(@PathVariable("id") UUID id) {
        return ResponseEntity
                .ok(budgetService.getBudgetById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    @PostMapping("/manager/budgets")
    @RequireCapability(Capability.BUDGET_REQUEST_CREATE)
    public ResponseEntity<BudgetResponse> createBudget(@Valid @RequestBody BudgetRequest budgetRequest) {
        return ResponseEntity.ok(budgetService
                .createBudget(com.construction.erp.security.TenantContext.getCurrentTenant(), budgetRequest));
    }

    @PutMapping("/manager/budgets/{id}")
    @RequireCapability(value = Capability.BUDGET_REQUEST_CREATE, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> updateBudget(
            @PathVariable("id") UUID id,
            @Valid @RequestBody BudgetRequest budgetRequest) {
        return ResponseEntity.ok(budgetService
                .updateBudget(com.construction.erp.security.TenantContext.getCurrentTenant(), id, budgetRequest));
    }

    @DeleteMapping("/manager/budgets/{id}")
    @RequireCapability(value = Capability.BUDGET_REQUEST_CREATE, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<Void> deleteBudget(@PathVariable("id") UUID id) {
        budgetService.deleteBudget(com.construction.erp.security.TenantContext.getCurrentTenant(), id);
        return ResponseEntity.noContent().build();
    }

    /**
     * ACCOUNTANT ENDPOINTS
     */
    @GetMapping("/accountant/budgets/project/{projectId}")
    @RequireCapability(Capability.BUDGET_VIEW_INTERNAL)
    public ResponseEntity<List<BudgetResponse>> getAccountantBudgetsByProject(
            @PathVariable("projectId") UUID projectId) {
        return ResponseEntity.ok(budgetService.getBudgetsByProject(projectId,
                com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/accountant/budgets/{id}")
    @RequireCapability(value = Capability.BUDGET_VIEW_INTERNAL, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> getAccountantBudgetById(@PathVariable("id") UUID id) {
        return ResponseEntity
                .ok(budgetService.getBudgetById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    /**
     * WORKFLOW ENDPOINTS
     */

    // OWNER: Approve Budget (REQUESTED → APPROVED)
    @PostMapping("/owner/budgets/{id}/approve")
    @RequireCapability(value = Capability.BUDGET_REQUEST_APPROVE, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> approveBudget(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(budgetService.approveBudget(tenantId, id, principal.getId()));
    }

    // ACCOUNTANT: Disburse Budget (APPROVED → DISBURSED)
    @PostMapping("/accountant/budgets/{id}/disburse")
    @RequireCapability(value = Capability.BUDGET_DISBURSE, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> disburseBudget(
            @PathVariable("id") UUID id,
            @RequestParam(required = false) String notes) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.disburseBudget(tenantId, id, notes));
    }

    // ACCOUNTANT: Close Budget (DISBURSED → CLOSED)
    @PostMapping("/accountant/budgets/{id}/close")
    @RequireCapability(value = Capability.BUDGET_DISBURSE, resourceId = "id", resourceType = "BUDGET")
    public ResponseEntity<BudgetResponse> closeBudget(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.closeBudget(tenantId, id));
    }
}
