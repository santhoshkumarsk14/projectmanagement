package com.construction.erp.worker.repository;

import com.construction.erp.worker.entity.WorkerDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface WorkerDocumentRepository extends JpaRepository<WorkerDocument, UUID> {
    List<WorkerDocument> findByWorkerIdAndTenantId(UUID workerId, UUID tenantId);

    List<WorkerDocument> findByTenantId(UUID tenantId);

    List<WorkerDocument> findByTenantIdAndExpiryDateBefore(UUID tenantId, LocalDate date);

    List<WorkerDocument> findByTenantIdAndExpiryDateBetween(UUID tenantId, LocalDate start, LocalDate end);

    List<WorkerDocument> findByWorkerIdAndTenantIdAndExpiryDateBefore(UUID workerId, UUID tenantId, LocalDate date);
}
