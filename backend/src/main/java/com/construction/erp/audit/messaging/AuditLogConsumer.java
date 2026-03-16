package com.construction.erp.audit.messaging;

import com.construction.erp.audit.entity.AuditLog;
import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.audit.repository.AuditRepository;
import com.construction.erp.common.messaging.dto.EventDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Kafka Consumer for persistence of Audit Logs
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AuditLogConsumer {

    private final AuditRepository auditRepository;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "audit-logs", groupId = "construction-erp-group")
    public void handleAuditLog(EventDTO event) {
        if (!"AUDIT_LOG".equals(event.getEventType())) {
            return;
        }

        try {
            Map<String, Object> payload = event.getPayload();

            AuditLog auditLog = AuditLog.builder()
                    .entityName((String) payload.get("entityName"))
                    .entityId(java.util.UUID.fromString((String) payload.get("entityId")))
                    .actionType(AuditActionType.valueOf((String) payload.get("actionType")))
                    .oldValue(objectMapper.writeValueAsString(payload.get("oldValue")))
                    .newValue(objectMapper.writeValueAsString(payload.get("newValue")))
                    .changedBy((String) payload.get("changedBy"))
                    .changedAt(LocalDateTime.parse((String) payload.get("changedAt")))
                    .build();

            auditLog.setTenantId(event.getTenantId());

            auditRepository.save(auditLog);
            log.info("Persisted audit log for entity: {} (ID: {})",
                    auditLog.getEntityName(), auditLog.getEntityId());

        } catch (Exception e) {
            log.error("Failed to process and persist audit log from Kafka", e);
        }
    }
}
