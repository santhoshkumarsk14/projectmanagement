package com.construction.erp.worker.repository;

import com.construction.erp.worker.entity.WorkerCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface WorkerCategoryRepository extends JpaRepository<WorkerCategory, UUID> {
    List<WorkerCategory> findByTenantId(UUID tenantId);
}
