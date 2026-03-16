package com.construction.erp.site.repository;

import com.construction.erp.site.entity.DailyLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository("siteDailyLogRepository")
public interface DailyLogRepository extends JpaRepository<DailyLog, UUID> {
    List<DailyLog> findByProjectIdAndTenantIdOrderByLogTimeDesc(UUID projectId, UUID tenantId);

    List<DailyLog> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<DailyLog> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);

    List<DailyLog> findByLogTimeBetweenAndTenantIdAndIsDeletedFalse(LocalDateTime startDate, LocalDateTime endDate,
            UUID tenantId);

    Optional<DailyLog> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
}
