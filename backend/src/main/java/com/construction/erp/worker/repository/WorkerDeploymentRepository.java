package com.construction.erp.worker.repository;

import com.construction.erp.worker.entity.WorkerDeployment;
import com.construction.erp.worker.enums.DeploymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface WorkerDeploymentRepository extends JpaRepository<WorkerDeployment, UUID> {
    List<WorkerDeployment> findByWorkerIdAndTenantId(UUID workerId, UUID tenantId);

    List<WorkerDeployment> findByProjectIdAndTenantId(UUID projectId, UUID tenantId);

    List<WorkerDeployment> findByProjectIdAndStatus(UUID projectId, DeploymentStatus status);

    long countByTenantIdAndStatus(UUID tenantId, DeploymentStatus status);
}
