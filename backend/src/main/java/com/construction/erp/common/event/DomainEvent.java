package com.construction.erp.common.event;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Base Domain Event
 * All domain events should extend this class
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public abstract class DomainEvent {

    private String eventId = UUID.randomUUID().toString();
    private LocalDateTime occurredAt = LocalDateTime.now();
    private String eventType;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID tenantId;

    public DomainEvent(String eventType, UUID tenantId) {
        this.eventType = eventType;
        this.tenantId = tenantId;
        this.eventId = UUID.randomUUID().toString();
        this.occurredAt = LocalDateTime.now();
    }
}
