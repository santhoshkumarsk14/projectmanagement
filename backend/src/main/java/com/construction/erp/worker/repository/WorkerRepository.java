package com.construction.erp.worker.repository;

import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.enums.WorkerStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkerRepository extends JpaRepository<Worker, UUID> {
    List<Worker> findByTenantId(UUID tenantId);

    List<Worker> findByTenantIdAndStatus(UUID tenantId, WorkerStatus status);

    Optional<Worker> findByIdAndTenantId(UUID id, UUID tenantId);

    boolean existsByIcPassportNoAndTenantId(String icPassportNo, UUID tenantId);
}
