package com.construction.erp.budget.repository;

import com.construction.erp.budget.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Budget Entity
 */
@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {

    List<Budget> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);

    List<Budget> findByProjectIdAndTenantId(UUID projectId, UUID tenantId);

    List<Budget> findByTenantId(UUID tenantId);

    List<Budget> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    Optional<Budget> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);

    @Query("SELECT SUM(b.plannedAmount) FROM Budget b WHERE b.projectId = :projectId AND b.tenantId = :tenantId AND b.isDeleted = false")
    BigDecimal getTotalPlannedBudget(UUID projectId, UUID tenantId);

    @Query("SELECT SUM(b.actualAmount) FROM Budget b WHERE b.projectId = :projectId AND b.tenantId = :tenantId AND b.isDeleted = false")
    BigDecimal getTotalActualCost(UUID projectId, UUID tenantId);
}
