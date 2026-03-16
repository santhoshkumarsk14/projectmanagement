package com.construction.erp.budget.controller;

import com.construction.erp.budget.dto.ExpenseRequest;
import com.construction.erp.budget.dto.ExpenseResponse;
import com.construction.erp.budget.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST Controller for Expense Management
 */
@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @PostMapping
    @RequireCapability(Capability.EXPENSE_CREATE)
    public ResponseEntity<ExpenseResponse> createExpense(@Valid @RequestBody ExpenseRequest expenseRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(expenseService.createExpense(expenseRequest, tenantId));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.EXPENSE_VIEW)
    public ResponseEntity<ExpenseResponse> getExpenseById(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(expenseService.getExpenseById(id, tenantId));
    }

    @GetMapping
    @RequireCapability(Capability.EXPENSE_VIEW)
    public ResponseEntity<List<ExpenseResponse>> getAllExpenses() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(expenseService.getAllExpenses(tenantId));
    }

    @GetMapping("/budget/{budgetId}")
    @RequireCapability(Capability.EXPENSE_VIEW)
    public ResponseEntity<List<ExpenseResponse>> getExpensesByBudget(@PathVariable UUID budgetId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(expenseService.getExpensesByBudget(budgetId, tenantId));
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.EXPENSE_VIEW)
    public ResponseEntity<List<ExpenseResponse>> getExpensesByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(expenseService.getExpensesByProject(projectId));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.EXPENSE_UPDATE)
    public ResponseEntity<ExpenseResponse> updateExpense(
            @PathVariable UUID id,
            @Valid @RequestBody ExpenseRequest expenseRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(expenseService.updateExpense(id, expenseRequest, tenantId));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.EXPENSE_DELETE)
    public ResponseEntity<Void> deleteExpense(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        expenseService.deleteExpense(id, tenantId);
        return ResponseEntity.noContent().build();
    }
}
