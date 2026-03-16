package com.construction.erp.budget.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.budget.entity.BudgetModificationRequest;
import com.construction.erp.budget.entity.BudgetModificationRequest.RequestStatus;
import com.construction.erp.budget.service.BudgetService;
import com.construction.erp.security.TenantContext;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

/**
 * Unified Budget Request Controller
 * Provides /api/budget-requests endpoints that the frontend calls.
 */
@RestController
@RequestMapping("/api/budget-requests")
@RequiredArgsConstructor
public class UnifiedBudgetRequestController {

    private final BudgetService budgetService;
    private final UserRepository userRepository;

    @GetMapping
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<List<BudgetModificationRequest>> getAllRequests() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(budgetService.getAllRequests(tenantId));
    }

    @GetMapping("/pending")
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<List<BudgetModificationRequest>> getPendingRequests() {
        UUID tenantId = TenantContext.getCurrentTenant();
        String role = extractRole();
        RequestStatus status = role.equals("OWNER") || role.equals("ORG_ADMIN")
                ? RequestStatus.PENDING_OWNER_APPROVAL
                : RequestStatus.PENDING_DISBURSEMENT;
        return ResponseEntity.ok(budgetService.getRequestsByStatus(tenantId, status));
    }

    @PostMapping
    @RequireCapability(Capability.BUDGET_REQUEST_CREATE)
    public ResponseEntity<BudgetModificationRequest> createRequest(
            @RequestBody BudgetModificationRequest budgetRequest,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID userId = getUserId(principal);
        budgetRequest.setRequesterId(userId);
        return ResponseEntity.ok(budgetService.createModificationRequest(tenantId, budgetRequest));
    }

    @PutMapping("/{id}/status")
    @RequireCapability(Capability.BUDGET_REQUEST_APPROVE)
    public ResponseEntity<BudgetModificationRequest> updateStatus(
            @PathVariable UUID id,
            @RequestParam String status,
            @RequestParam(required = false) String notes,
            Principal principal) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID userId = getUserId(principal);
        RequestStatus requestStatus = RequestStatus.valueOf(status);
        return ResponseEntity.ok(budgetService.updateRequestStatus(tenantId, id, requestStatus, notes, userId));
    }

    private UUID getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    private String extractRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "WORKER";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring(5))
                .findFirst()
                .orElse("WORKER");
    }
}
