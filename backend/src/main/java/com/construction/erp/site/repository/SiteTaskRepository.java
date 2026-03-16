package com.construction.erp.site.repository;

import com.construction.erp.site.entity.SiteTask;
import com.construction.erp.site.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SiteTaskRepository extends JpaRepository<SiteTask, UUID> {
    List<SiteTask> findByProjectId(UUID projectId);

    List<SiteTask> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<SiteTask> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);

    List<SiteTask> findByStatusAndTenantIdAndIsDeletedFalse(TaskStatus status, UUID tenantId);

    List<SiteTask> findByDueDateAndTenantIdAndIsDeletedFalse(LocalDate dueDate, UUID tenantId);

    Optional<SiteTask> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
}
