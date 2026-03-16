package com.construction.erp.budget.repository;

import com.construction.erp.budget.entity.BudgetModificationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BudgetModificationRepository extends JpaRepository<BudgetModificationRequest, UUID> {

    List<BudgetModificationRequest> findByTenantIdAndStatus(UUID tenantId,
            BudgetModificationRequest.RequestStatus status);

    List<BudgetModificationRequest> findByTenantId(UUID tenantId);

    List<BudgetModificationRequest> findByProjectIdAndTenantId(UUID projectId, UUID tenantId);
}
