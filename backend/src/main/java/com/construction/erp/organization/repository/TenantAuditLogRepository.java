package com.construction.erp.organization.repository;

import com.construction.erp.organization.entity.TenantAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface TenantAuditLogRepository extends JpaRepository<TenantAuditLog, UUID> {
    org.springframework.data.domain.Page<TenantAuditLog> findByTenantId(UUID tenantId,
            org.springframework.data.domain.Pageable pageable);

    java.util.List<TenantAuditLog> findByTenantId(UUID tenantId, org.springframework.data.domain.Sort sort);
}
