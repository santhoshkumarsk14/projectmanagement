package com.construction.erp.audit.service;

import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.common.messaging.KafkaProducerService;
import com.construction.erp.common.messaging.dto.EventDTO;
import com.construction.erp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final KafkaProducerService kafkaProducerService;

    public void logChange(String entityName, String entityId, AuditActionType actionType, Object oldValue,
            Object newValue, String changedBy) {
        try {
            UUID tenantId = TenantContext.getCurrentTenant();

            EventDTO event = EventDTO.builder()
                    .eventId(UUID.randomUUID().toString())
                    .eventType("AUDIT_LOG")
                    .tenantId(tenantId)
                    .source("AuditService")
                    .payload(Map.of(
                            "entityName", entityName,
                            "entityId", entityId,
                            "actionType", actionType.name(),
                            "oldValue", oldValue != null ? oldValue : Map.of(),
                            "newValue", newValue != null ? newValue : Map.of(),
                            "changedBy", changedBy != null ? changedBy : "SYSTEM",
                            "changedAt", LocalDateTime.now().toString()))
                    .build();

            kafkaProducerService.sendEvent("audit-logs", event);
        } catch (Exception e) {
            log.error("Failed to dispatch audit log to Kafka", e);
        }
    }
}
