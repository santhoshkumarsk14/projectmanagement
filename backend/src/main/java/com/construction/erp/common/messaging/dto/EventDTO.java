package com.construction.erp.common.messaging.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Generic DTO for Kafka Events
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class EventDTO {
    private String eventId;
    private String eventType;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID tenantId;
    private String source;
    private Map<String, Object> payload;

    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}
