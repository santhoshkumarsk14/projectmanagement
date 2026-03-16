package com.construction.erp.dailylog.repository;

import com.construction.erp.dailylog.entity.DailyLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DailyLogRepository extends JpaRepository<DailyLog, UUID> {
    
    List<DailyLog> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);
    
    List<DailyLog> findBySupervisorIdAndTenantIdAndIsDeletedFalse(UUID supervisorId, UUID tenantId);
    
    Optional<DailyLog> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
    
    List<DailyLog> findByProjectIdAndLogDateBetweenAndTenantIdAndIsDeletedFalse(
            UUID projectId, LocalDate startDate, LocalDate endDate, UUID tenantId);
}
