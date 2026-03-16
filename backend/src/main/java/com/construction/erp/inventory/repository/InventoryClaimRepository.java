package com.construction.erp.inventory.repository;

import com.construction.erp.inventory.entity.InventoryClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InventoryClaimRepository extends JpaRepository<InventoryClaim, UUID> {
    List<InventoryClaim> findByProjectIdAndIsDeletedFalse(UUID projectId);

    List<InventoryClaim> findByRequesterIdAndIsDeletedFalse(UUID requesterId);

    List<InventoryClaim> findByTenantIdAndIsDeletedFalse(UUID tenantId);
}
