package com.construction.erp.contract.repository;

import com.construction.erp.contract.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContractRepository extends JpaRepository<Contract, UUID> {
    List<Contract> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<Contract> findByClientIdAndTenantIdAndIsDeletedFalse(UUID clientId, UUID tenantId);

    Optional<Contract> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);
}
