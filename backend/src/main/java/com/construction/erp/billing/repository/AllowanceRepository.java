package com.construction.erp.billing.repository;

import com.construction.erp.billing.entity.Allowance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface AllowanceRepository extends JpaRepository<Allowance, UUID> {
    List<Allowance> findByTenantId(UUID tenantId);

    List<Allowance> findByProjectIdAndAllowanceDateBetween(UUID projectId, LocalDate start, LocalDate end);

    List<Allowance> findByWorkerIdAndAllowanceDateBetween(UUID workerId, LocalDate start, LocalDate end);
}
