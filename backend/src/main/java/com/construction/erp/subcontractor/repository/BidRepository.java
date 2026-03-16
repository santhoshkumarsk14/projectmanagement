package com.construction.erp.subcontractor.repository;

import com.construction.erp.subcontractor.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BidRepository extends JpaRepository<Bid, UUID> {
    List<Bid> findByProjectId(UUID projectId);

    List<Bid> findBySubcontractorId(UUID subcontractorId);

    List<Bid> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<Bid> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);

    List<Bid> findBySubcontractorIdAndTenantIdAndIsDeletedFalse(UUID subcontractorId, UUID tenantId);

    Optional<Bid> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
}
