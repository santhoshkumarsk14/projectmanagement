package com.construction.erp.budget.controller;

import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.budget.entity.BudgetModificationRequest;
import com.construction.erp.budget.entity.BudgetModificationRequest.RequestStatus;
import com.construction.erp.budget.service.BudgetService;
import com.construction.erp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;

/**
 * Budget Modification Controller
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BudgetModificationController {

    private final BudgetService budgetService;
    private final UserRepository userRepository;

    /**
     * MANAGER ENDPOINTS
     */
    @PostMapping("/manager/budget-requests")
    @RequireCapability(Capability.BUDGET_REQUEST_CREATE)
    public ResponseEntity<BudgetModificationRequest> createRequest(
            @RequestBody BudgetModificationRequest budgetRequest,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID userId = getUserId(principal);
        budgetRequest.setRequesterId(userId);
        return ResponseEntity.ok(budgetService.createModificationRequest(tenantId, budgetRequest));
    }

    @GetMapping("/manager/budget-requests")
    @RequireCapability(Capability.BUDGET_VIEW_INTERNAL)
    public ResponseEntity<List<BudgetModificationRequest>> getManagerRequests() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getAllRequests(tenantId));
    }

    /**
     * OWNER ENDPOINTS
     */
    @GetMapping("/owner/budget-requests")
    @RequireCapability(Capability.BUDGET_VIEW_SUMMARY)
    public ResponseEntity<List<BudgetModificationRequest>> getOwnerRequests() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getAllRequests(tenantId));
    }

    @GetMapping("/owner/budget-requests/pending")
    @RequireCapability(Capability.BUDGET_VIEW_SUMMARY)
    public ResponseEntity<List<BudgetModificationRequest>> getPendingOwnerApproval() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getRequestsByStatus(tenantId, RequestStatus.PENDING_OWNER_APPROVAL));
    }

    @PutMapping("/owner/budget-requests/{id}/approve")
    @RequireCapability(value = Capability.BUDGET_REQUEST_APPROVE, resourceId = "id", resourceType = "BUDGET_REQUEST")
    public ResponseEntity<BudgetModificationRequest> ownerApprove(
            @PathVariable("id") UUID id,
            @RequestParam(required = false) String notes,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID approverId = getUserId(principal);
        return ResponseEntity.ok(
                budgetService.updateRequestStatus(tenantId, id, RequestStatus.PENDING_DISBURSEMENT, notes, approverId));
    }

    @PutMapping("/owner/budget-requests/{id}/reject")
    @RequireCapability(value = Capability.BUDGET_REQUEST_REJECT, resourceId = "id", resourceType = "BUDGET_REQUEST")
    public ResponseEntity<BudgetModificationRequest> ownerReject(
            @PathVariable("id") UUID id,
            @RequestParam(required = false) String notes,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID approverId = getUserId(principal);
        return ResponseEntity
                .ok(budgetService.updateRequestStatus(tenantId, id, RequestStatus.OWNER_REJECTED, notes, approverId));
    }

    /**
     * ACCOUNTANT ENDPOINTS
     */
    @GetMapping("/accountant/budget-requests")
    @RequireCapability(Capability.BUDGET_VIEW_INTERNAL)
    public ResponseEntity<List<BudgetModificationRequest>> getAccountantRequests() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getAllRequests(tenantId));
    }

    @GetMapping("/accountant/budget-requests/pending")
    @RequireCapability(Capability.BUDGET_VIEW_INTERNAL)
    public ResponseEntity<List<BudgetModificationRequest>> getPendingAccountant() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getRequestsByStatus(tenantId, RequestStatus.PENDING_DISBURSEMENT));
    }

    @PutMapping("/accountant/budget-requests/{id}/process")
    @RequireCapability(value = Capability.BUDGET_DISBURSE, resourceId = "id", resourceType = "BUDGET_REQUEST")
    public ResponseEntity<BudgetModificationRequest> accountantProcess(
            @PathVariable("id") UUID id,
            @RequestParam(required = false) String notes,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID accountantId = getUserId(principal);
        return ResponseEntity.ok(budgetService.accountantProcess(tenantId, id, notes, accountantId));
    }

    @PutMapping("/accountant/budget-requests/{id}/reject")
    @RequireCapability(value = Capability.BUDGET_DISBURSE, resourceId = "id", resourceType = "BUDGET_REQUEST")
    public ResponseEntity<BudgetModificationRequest> accountantReject(
            @PathVariable("id") UUID id,
            @RequestParam(required = false) String notes,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID accountantId = getUserId(principal);
        return ResponseEntity.ok(budgetService.accountantReject(tenantId, id, notes, accountantId));
    }

    private UUID getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
