package com.construction.erp.project.repository;

import com.construction.erp.project.entity.ProjectFinancialSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectFinancialSnapshotRepository extends JpaRepository<ProjectFinancialSnapshot, UUID> {
    List<ProjectFinancialSnapshot> findByProjectIdAndTenantId(UUID projectId, UUID tenantId);

    // Efficiently get snapshots for a project in a time range for trend analysis
    List<ProjectFinancialSnapshot> findByProjectIdAndTenantIdAndSnapshotMonthBetween(UUID projectId, UUID tenantId,
            LocalDate start,
            LocalDate end);
}
