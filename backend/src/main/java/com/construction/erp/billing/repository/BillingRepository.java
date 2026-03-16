package com.construction.erp.billing.repository;

import com.construction.erp.billing.entity.Billing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BillingRepository extends JpaRepository<Billing, UUID> {
    List<Billing> findByTenantId(UUID tenantId);

    List<Billing> findByProjectIdAndTenantId(UUID projectId, UUID tenantId);

    List<Billing> findByProjectIdAndBillingDateBetween(UUID projectId, java.time.LocalDate start,
            java.time.LocalDate end);

    List<Billing> findByTenantIdAndBillingDateBetween(UUID tenantId, java.time.LocalDate start,
            java.time.LocalDate end);
}
