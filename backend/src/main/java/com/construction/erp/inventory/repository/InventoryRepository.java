package com.construction.erp.inventory.repository;

import com.construction.erp.inventory.entity.Inventory;
import com.construction.erp.inventory.enums.InventoryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Inventory Entity
 */
@Repository
public interface InventoryRepository extends JpaRepository<Inventory, UUID> {

    List<Inventory> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<Inventory> findByProjectIdAndTenantIdAndIsDeletedFalse(UUID projectId, UUID tenantId);

    List<Inventory> findByTenantIdAndStatusAndIsDeletedFalse(UUID tenantId, InventoryStatus status);

    Optional<Inventory> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);

    Optional<Inventory> findByQrCodeAndTenantIdAndIsDeletedFalse(String qrCode, UUID tenantId);
}
