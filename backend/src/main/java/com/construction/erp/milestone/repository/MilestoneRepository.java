package com.construction.erp.milestone.repository;

import com.construction.erp.milestone.entity.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MilestoneRepository extends JpaRepository<Milestone, UUID> {
    
    List<Milestone> findByTenantIdAndIsDeletedFalse(UUID tenantId);
    
    List<Milestone> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);
    
    Optional<Milestone> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
}
