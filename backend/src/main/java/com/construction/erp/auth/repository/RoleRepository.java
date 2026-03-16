package com.construction.erp.auth.repository;

import com.construction.erp.auth.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoleRepository extends JpaRepository<Role, UUID> {
    Optional<Role> findByNameAndTenantId(String name, UUID tenantId);

    Optional<Role> findByNameAndIsSystemRoleTrue(String name);

    java.util.List<Role> findByTenantIdAndIsDeletedFalse(UUID tenantId);
}
