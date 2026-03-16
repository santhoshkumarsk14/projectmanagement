package com.construction.erp.employee.messaging;

import com.construction.erp.common.messaging.dto.EventDTO;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Kafka Consumer for Leave Workflow events
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class LeaveWorkflowConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "leave-workflow-events", groupId = "construction-erp-group")
    public void handleLeaveRequested(EventDTO event) {
        if (!"LEAVE_REQUESTED".equals(event.getEventType())) {
            return;
        }

        log.info("Processing Kafka event: LEAVE_REQUESTED for request: {}", event.getEventId());

        String managerId = (String) event.getPayload().get("managerId");
        String employeeName = (String) event.getPayload().get("employeeName");
        Integer days = (Integer) event.getPayload().get("days");
        String type = (String) event.getPayload().get("type");
        String start = (String) event.getPayload().get("startDate");
        String end = (String) event.getPayload().get("endDate");

        if (managerId != null && !"NONE".equals(managerId)) {
            String title = "New Leave Request: " + employeeName;
            String message = String.format("%s has requested %d days of %s leave from %s to %s.",
                    employeeName, days, type, start, end);

            notificationService.createNotification(
                    managerId,
                    event.getTenantId(),
                    title,
                    message,
                    NotificationType.ALERT,
                    NotificationPriority.HIGH,
                    "/employee/leave/approvals",
                    "LEAVE_APPROVAL");
            log.info("Sent leave approval notification via Kafka to manager: {}", managerId);
        } else {
            log.warn("No manager found for event: {}. Scaling notification skipped.", event.getEventId());
        }
    }
}
