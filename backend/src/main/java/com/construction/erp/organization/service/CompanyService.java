package com.construction.erp.organization.service;

import com.construction.erp.common.exception.DuplicateResourceException;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.exception.UnauthorizedException;
import com.construction.erp.organization.dto.CompanyRequest;
import com.construction.erp.organization.dto.CompanyResponse;
import com.construction.erp.organization.entity.Company;
import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.repository.CompanyRepository;
import com.construction.erp.organization.repository.OrganizationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final OrganizationRepository organizationRepository;

    @Transactional(readOnly = true)
    public List<CompanyResponse> getAllCompanies(UUID tenantId) {
        return companyRepository.findByTenantIdAndIsDeletedFalse(tenantId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse> getActiveCompanies(UUID tenantId) {
        return companyRepository.findByTenantIdAndIsActiveTrueAndIsDeletedFalse(tenantId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CompanyResponse getCompanyById(UUID tenantId, UUID companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", companyId));
        if (!company.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Access denied: company does not belong to this tenant");
        }
        return toResponse(company);
    }

    @Transactional
    public CompanyResponse createCompany(UUID tenantId, CompanyRequest request) {
        if (companyRepository.existsByNameAndTenantIdAndIsDeletedFalse(request.getName(), tenantId)) {
            throw new DuplicateResourceException("Company", "name", request.getName());
        }

        Organization org = organizationRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", "id", tenantId));

        Company company = Company.builder()
                .name(request.getName())
                .registrationNumber(request.getRegistrationNumber())
                .address(request.getAddress())
                .phone(request.getPhone())
                .email(request.getEmail())
                .industry(request.getIndustry())
                .organization(org)
                .isActive(true)
                .build();
        company.setTenantId(tenantId);

        Company saved = companyRepository.save(company);
        log.info("Company created: {} for tenant {}", saved.getName(), tenantId);
        return toResponse(saved);
    }

    @Transactional
    public CompanyResponse updateCompany(UUID tenantId, UUID companyId, CompanyRequest request) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", companyId));
        if (!company.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Access denied: company does not belong to this tenant");
        }

        company.setName(request.getName());
        company.setRegistrationNumber(request.getRegistrationNumber());
        company.setAddress(request.getAddress());
        company.setPhone(request.getPhone());
        company.setEmail(request.getEmail());
        company.setIndustry(request.getIndustry());

        Company saved = companyRepository.save(company);
        log.info("Company updated: {} for tenant {}", saved.getName(), tenantId);
        return toResponse(saved);
    }

    @Transactional
    public void deleteCompany(UUID tenantId, UUID companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", companyId));
        if (!company.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Access denied: company does not belong to this tenant");
        }
        company.setIsDeleted(true);
        company.setDeletedAt(java.time.LocalDateTime.now());
        companyRepository.save(company);
        log.info("Company soft-deleted: {} for tenant {}", company.getName(), tenantId);
    }

    private CompanyResponse toResponse(Company c) {
        return CompanyResponse.builder()
                .id(c.getId())
                .name(c.getName())
                .registrationNumber(c.getRegistrationNumber())
                .address(c.getAddress())
                .phone(c.getPhone())
                .email(c.getEmail())
                .industry(c.getIndustry())
                .isActive(c.getIsActive())
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }
}
