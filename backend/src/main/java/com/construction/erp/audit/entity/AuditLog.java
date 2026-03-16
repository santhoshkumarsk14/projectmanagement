package com.construction.erp.audit.entity;

import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "audit_log", indexes = {
        @Index(name = "idx_tenant_audit", columnList = "tenant_id"),
        @Index(name = "idx_audit_entity", columnList = "entity_name, entity_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog extends BaseEntity {

    @Column(name = "entity_name", nullable = false)
    private String entityName;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "entity_id", nullable = false, columnDefinition = "CHAR(36)")
    private UUID entityId;

    @Column(name = "capability_used")
    private String capabilityUsed;

    @Column(name = "trace_id", updatable = false)
    private String traceId;

    @Enumerated(EnumType.STRING)
    @Column(name = "action_type", nullable = false, columnDefinition = "VARCHAR(50)")
    private AuditActionType actionType;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "old_value", columnDefinition = "json")
    private String oldValue;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "new_value", columnDefinition = "json")
    private String newValue;

    @Column(name = "changed_by")
    private String changedBy;

    @Column(name = "changed_at")
    private LocalDateTime changedAt;

    @PrePersist
    protected void onPrePersist() {
        super.onCreate();
        if (changedAt == null) {
            changedAt = LocalDateTime.now();
        }
    }
}
