package com.construction.erp.billing.repository;

import com.construction.erp.billing.entity.BillingPeriodLock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BillingPeriodLockRepository extends JpaRepository<BillingPeriodLock, UUID> {

    Optional<BillingPeriodLock> findByProjectIdAndPeriodStartAndPeriodEnd(UUID projectId, LocalDate periodStart,
            LocalDate periodEnd);

    // Check if a date falls within any locked period for a project
    @org.springframework.data.jpa.repository.Query("SELECT CASE WHEN COUNT(bpl) > 0 THEN true ELSE false END FROM BillingPeriodLock bpl WHERE bpl.project.id = :projectId AND bpl.isLocked = true AND :date BETWEEN bpl.periodStart AND bpl.periodEnd")
    boolean isDateLocked(UUID projectId, LocalDate date);
}
