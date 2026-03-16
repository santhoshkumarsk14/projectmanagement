package com.construction.erp.organization.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.organization.dto.CompanyRequest;
import com.construction.erp.organization.dto.CompanyResponse;
import com.construction.erp.organization.service.CompanyService;
import com.construction.erp.security.TenantContext;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Company Controller — CRUD for companies under an organization.
 * Only ORGANIZATION_OWNER and ORG_ADMIN can manage companies.
 */
@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;

    @GetMapping
    @RequireCapability(Capability.COMPANY_VIEW)
    public ResponseEntity<List<CompanyResponse>> getAllCompanies() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(companyService.getAllCompanies(tenantId));
    }

    @GetMapping("/active")
    @RequireCapability(Capability.COMPANY_VIEW)
    public ResponseEntity<List<CompanyResponse>> getActiveCompanies() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(companyService.getActiveCompanies(tenantId));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.COMPANY_VIEW)
    public ResponseEntity<CompanyResponse> getCompanyById(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(companyService.getCompanyById(tenantId, id));
    }

    @PostMapping
    @RequireCapability(Capability.COMPANY_CONFIGURE)
    public ResponseEntity<CompanyResponse> createCompany(@Valid @RequestBody CompanyRequest request) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(companyService.createCompany(tenantId, request));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.COMPANY_CONFIGURE)
    public ResponseEntity<CompanyResponse> updateCompany(@PathVariable UUID id,
            @Valid @RequestBody CompanyRequest request) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(companyService.updateCompany(tenantId, id, request));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.COMPANY_CONFIGURE)
    public ResponseEntity<Void> deleteCompany(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        companyService.deleteCompany(tenantId, id);
        return ResponseEntity.noContent().build();
    }
}
