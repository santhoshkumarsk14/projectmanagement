package com.construction.erp.organization.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tenant_audit_logs", indexes = {
        @Index(name = "idx_audit_tenant_id", columnList = "tenant_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TenantAuditLog extends BaseEntity {

    @Column(length = 100)
    private String performedBy; // Email or User ID of who performed action

    @Column(nullable = false, length = 50)
    private String actionType; // e.g., CREATED, ACTIVATED, SUSPENDED, PLAN_CHANGED

    @Column(columnDefinition = "TEXT")
    private String oldValue;

    @Column(columnDefinition = "TEXT")
    private String newValue;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(length = 50)
    private String ipAddress;
}
