package com.construction.erp.budget.repository;

import com.construction.erp.budget.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Expense Entity
 */
@Repository
public interface ExpenseRepository extends JpaRepository<Expense, UUID> {

    List<Expense> findByProjectIdAndIsDeletedFalse(UUID projectId);

    List<Expense> findByBudgetIdAndIsDeletedFalse(UUID budgetId);

    List<Expense> findByTenantIdAndApprovedAndIsDeletedFalse(UUID tenantId, Boolean approved);

    Optional<Expense> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);

    List<Expense> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<Expense> findByBudgetIdAndTenantIdAndIsDeletedFalse(UUID budgetId, UUID tenantId);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.projectId = :projectId AND e.approved = true AND e.isDeleted = false")
    BigDecimal getTotalApprovedExpenses(UUID projectId);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.tenantId = :tenantId AND e.approved = true AND e.isPaid = true AND e.isDeleted = false")
    BigDecimal sumPaidExpensesByTenantId(UUID tenantId);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.tenantId = :tenantId AND e.approved = true AND e.isPaid = false AND e.isDeleted = false")
    BigDecimal sumPayablesByTenantId(UUID tenantId);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.tenantId = :tenantId AND e.expenseDate BETWEEN :startDate AND :endDate AND e.isDeleted = false")
    BigDecimal sumExpensesBetweenByTenantId(UUID tenantId, java.time.LocalDate startDate, java.time.LocalDate endDate);
}
