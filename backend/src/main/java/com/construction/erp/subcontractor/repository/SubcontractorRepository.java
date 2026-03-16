package com.construction.erp.subcontractor.repository;

import com.construction.erp.subcontractor.entity.Subcontractor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SubcontractorRepository extends JpaRepository<Subcontractor, UUID> {
    boolean existsByRegistrationNumberAndTenantId(String registrationNumber, UUID tenantId);

    List<Subcontractor> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    Optional<Subcontractor> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
}
