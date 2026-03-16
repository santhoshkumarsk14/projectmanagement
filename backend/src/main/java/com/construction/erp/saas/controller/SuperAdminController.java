package com.construction.erp.saas.controller;

import com.construction.erp.organization.entity.Organization;
import com.construction.erp.saas.dto.CompanyOnboardingRequest;
import com.construction.erp.saas.service.SaaSAdminService;
import jakarta.validation.Valid;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import com.construction.erp.organization.entity.TenantAuditLog;

/**
 * Controller for Super Admin platform management
 */
@RestController
@RequestMapping("/api/platform")
@RequiredArgsConstructor
@RequireCapability(Capability.PLATFORM_ADMIN_ACCESS)
public class SuperAdminController {

    private final SaaSAdminService saaSAdminService;
    private final com.construction.erp.organization.repository.TenantAuditLogRepository auditLogRepository;

    /**
     * POST /api/platform/tenants
     * Onboard a new company (tenant)
     */
    @PostMapping("/tenants")
    public ResponseEntity<Map<String, Object>> onboardCompany(
            @Valid @RequestBody CompanyOnboardingRequest request,
            Principal principal) {
        String performedBy = principal != null ? principal.getName() : "system";
        return ResponseEntity.ok(saaSAdminService.onboardCompany(request, performedBy));
    }

    /**
     * GET /api/platform/insights
     * Get platform-wide insights
     */
    @GetMapping("/insights")
    public ResponseEntity<Map<String, Object>> getInsights() {
        return ResponseEntity.ok(saaSAdminService.getPlatformInsights());
    }

    /**
     * GET /api/platform/audit-logs
     * Get all tenant audit logs (For Super Admin)
     */
    @GetMapping("/audit-logs")
    public ResponseEntity<Page<TenantAuditLog>> getTenantAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(auditLogRepository.findAll(pageable));
    }

    /**
     * GET /api/platform/tenants
     * Get all onboarded companies
     */
    @GetMapping("/tenants")
    public ResponseEntity<List<Organization>> getAllCompanies() {
        return ResponseEntity.ok(saaSAdminService.getAllCompanies());
    }

    /**
     * PUT /api/platform/tenants/{id}/status
     * Update company active status
     */
    @PutMapping("/tenants/{id}/status")
    public ResponseEntity<Organization> updateCompanyStatus(
            @PathVariable UUID id,
            @RequestParam boolean isActive,
            Principal principal) {
        String performedBy = principal != null ? principal.getName() : "system";
        return ResponseEntity.ok(saaSAdminService.updateCompanyStatus(id, isActive, performedBy));
    }

    /**
     * PUT /api/platform/tenants/{id}/subscription
     * Update company subscription plan
     */
    @PutMapping("/tenants/{id}/subscription")
    public ResponseEntity<Organization> updateCompanySubscription(
            @PathVariable UUID id,
            @RequestParam String plan,
            Principal principal) {
        String performedBy = principal != null ? principal.getName() : "system";
        return ResponseEntity.ok(saaSAdminService.updateCompanySubscription(id, plan, performedBy));
    }

    /**
     * POST /api/platform/tenants/{id}/resend-activation
     * Resend activation email for a pending organization
     */
    @PostMapping("/tenants/{id}/resend-activation")
    public ResponseEntity<Map<String, Object>> resendActivation(@PathVariable UUID id) {
        return ResponseEntity.ok(saaSAdminService.resendActivation(id));
    }
}
