package com.construction.erp.organization.repository;

import com.construction.erp.organization.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CompanyRepository extends JpaRepository<Company, UUID> {

    List<Company> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<Company> findByOrganizationIdAndIsDeletedFalse(UUID organizationId);

    List<Company> findByTenantIdAndIsActiveTrueAndIsDeletedFalse(UUID tenantId);

    boolean existsByNameAndTenantIdAndIsDeletedFalse(String name, UUID tenantId);
}
