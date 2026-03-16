package com.construction.erp.subcontractor.service;

import com.construction.erp.security.TenantContext;
import com.construction.erp.subcontractor.entity.Subcontractor;
import com.construction.erp.subcontractor.repository.SubcontractorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SubcontractorService {

    private final SubcontractorRepository subcontractorRepository;
    private final com.construction.erp.common.service.ComplianceService complianceService;

    public List<Subcontractor> getAllSubcontractors() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return subcontractorRepository.findByTenantIdAndIsDeletedFalse(tenantId);
    }

    public Subcontractor getSubcontractorById(UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return subcontractorRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                .orElseThrow(() -> new RuntimeException("Subcontractor not found"));
    }

    @Transactional
    public Subcontractor createSubcontractor(Subcontractor subcontractor) {
        UUID tenantId = TenantContext.getCurrentTenant();
        subcontractor.setTenantId(tenantId);

        if (subcontractorRepository.existsByRegistrationNumberAndTenantId(subcontractor.getRegistrationNumber(),
                tenantId)) {
            // UEN should be unique across the system or at least within tenant
            // For now we just follow existing logic but with tenant context
        }

        // Auto-check compliance
        boolean isBizSafe = complianceService.checkBizSafeCompliance(subcontractor.getRegistrationNumber());
        boolean isCidb = complianceService.checkCidbCompliance(subcontractor.getRegistrationNumber());

        subcontractor.setBizSafeLevel3(isBizSafe);
        subcontractor.setCidbRegistered(isCidb);

        return subcontractorRepository.save(subcontractor);
    }

    @Transactional
    public Subcontractor updateSubcontractor(UUID id, Subcontractor details) {
        Subcontractor sub = getSubcontractorById(id);
        sub.setName(details.getName());
        sub.setContactPerson(details.getContactPerson());
        sub.setPhone(details.getPhone());
        sub.setEmail(details.getEmail());
        sub.setStatus(details.getStatus());
        sub.setRating(details.getRating());
        return subcontractorRepository.save(sub);
    }

    @Transactional
    public void deleteSubcontractor(UUID id) {
        Subcontractor sub = getSubcontractorById(id);
        sub.setIsDeleted(true);
        subcontractorRepository.save(sub);
    }
}
