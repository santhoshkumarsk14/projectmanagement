package com.construction.erp.organization.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.organization.dto.OrganizationRequest;
import com.construction.erp.organization.dto.OrganizationResponse;
import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.repository.OrganizationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for Organization management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrganizationService {

    private final OrganizationRepository organizationRepository;

    /**
     * Creates a new organization
     */
    public OrganizationResponse createOrganization(OrganizationRequest request) {
        log.info("Creating new organization: {}", request.getName());

        if (organizationRepository.existsByName(request.getName())) {
            throw new IllegalArgumentException("Organization with name '" + request.getName() + "' already exists");
        }

        Organization organization = Organization.builder()
                .name(request.getName())
                .address(request.getAddress())
                .phone(request.getPhone())
                .email(request.getEmail())
                .country(request.getCountry())
                .taxRate(request.getTaxRate())
                .taxRegistrationNumber(request.getTaxRegistrationNumber())
                .businessRegistrationNumber(request.getBusinessRegistrationNumber())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .currency(request.getCurrency() != null ? request.getCurrency() : "SGD")
                .timezone(request.getTimezone() != null ? request.getTimezone() : "Asia/Singapore")
                .build();

        Organization savedOrg = organizationRepository.save(organization);
        log.info("Organization created with ID: {}", savedOrg.getId());

        return mapToResponse(savedOrg);
    }

    /**
     * Gets organization by ID
     */
    @Transactional(readOnly = true)
    public OrganizationResponse getOrganizationById(UUID id) {
        log.info("Fetching organization by ID: {}", id);

        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", "id", id));

        return mapToResponse(organization);
    }

    /**
     * Gets all organizations
     */
    @Transactional(readOnly = true)
    public List<OrganizationResponse> getAllOrganizations() {
        log.info("Fetching all organizations");

        return organizationRepository.findAll().stream()
                .filter(org -> !org.getIsDeleted())
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Updates organization
     */
    public OrganizationResponse updateOrganization(UUID id, OrganizationRequest request) {
        log.info("Updating organization with ID: {}", id);

        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", "id", id));

        if (!organization.getName().equals(request.getName())
                && organizationRepository.existsByName(request.getName())) {
            throw new IllegalArgumentException("Organization with name '" + request.getName() + "' already exists");
        }

        organization.setName(request.getName());
        organization.setAddress(request.getAddress());
        organization.setPhone(request.getPhone());
        organization.setEmail(request.getEmail());
        organization.setCountry(request.getCountry());
        organization.setTaxRate(request.getTaxRate());
        organization.setTaxRegistrationNumber(request.getTaxRegistrationNumber());
        organization.setBusinessRegistrationNumber(request.getBusinessRegistrationNumber());
        if (request.getIsActive() != null) {
            organization.setIsActive(request.getIsActive());
        }
        if (request.getCurrency() != null) {
            organization.setCurrency(request.getCurrency());
        }
        if (request.getTimezone() != null) {
            organization.setTimezone(request.getTimezone());
        }

        Organization updatedOrg = organizationRepository.save(organization);
        log.info("Organization with ID: {} has been updated", id);

        return mapToResponse(updatedOrg);
    }

    /**
     * Soft deletes organization
     */
    public void deleteOrganization(UUID id) {
        log.info("Soft deleting organization with ID: {}", id);

        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", "id", id));

        organization.setIsDeleted(true);
        organization.setIsActive(false);
        organizationRepository.save(organization);
        log.info("Organization with ID: {} has been soft deleted", id);
    }

    /**
     * Maps Organization entity to OrganizationResponse DTO
     */
    private OrganizationResponse mapToResponse(Organization organization) {
        return OrganizationResponse.builder()
                .id(organization.getId())
                .name(organization.getName())
                .address(organization.getAddress())
                .phone(organization.getPhone())
                .email(organization.getEmail())
                .country(organization.getCountry())
                .taxRate(organization.getTaxRate())
                .taxRegistrationNumber(organization.getTaxRegistrationNumber())
                .businessRegistrationNumber(organization.getBusinessRegistrationNumber())
                .isActive(organization.getIsActive())
                .currency(organization.getCurrency())
                .timezone(organization.getTimezone())
                .createdAt(organization.getCreatedAt())
                .updatedAt(organization.getUpdatedAt())
                .subscriptionPlan(organization.getSubscriptionPlan())
                .subscriptionStatus(organization.getSubscriptionStatus())
                .subscriptionStartDate(organization.getSubscriptionStartDate())
                .subscriptionEndDate(organization.getSubscriptionEndDate())
                .onboardingDate(organization.getOnboardingDate())
                .build();
    }
}
