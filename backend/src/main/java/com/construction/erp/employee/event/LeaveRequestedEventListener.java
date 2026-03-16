package com.construction.erp.employee.event;

import com.construction.erp.common.messaging.KafkaProducerService;
import com.construction.erp.common.messaging.dto.EventDTO;
import com.construction.erp.employee.entity.LeaveRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Listener for LeaveRequestedEvent
 * Handles automated workflow actions like manager notifications
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class LeaveRequestedEventListener {

    private final KafkaProducerService kafkaProducerService;

    @EventListener
    public void handleLeaveRequestedEvent(LeaveRequestedEvent event) {
        LeaveRequest request = event.getLeaveRequest();
        log.info("Dispatching LeaveRequestedEvent to Kafka for request: {}", request.getId());

        EventDTO eventDto = EventDTO.builder()
                .eventId(request.getId().toString())
                .eventType("LEAVE_REQUESTED")
                .tenantId(request.getTenantId())
                .source("EmployeeService")
                .payload(Map.of(
                        "requestId", request.getId().toString(),
                        "employeeName", request.getEmployee().getFullName(),
                        "managerId",
                        request.getEmployee().getManager() != null
                                ? request.getEmployee().getManager().getUser().getId().toString()
                                : "NONE",
                        "days", request.getDays(),
                        "type", request.getLeaveType().getName(),
                        "startDate", request.getStartDate().toString(),
                        "endDate", request.getEndDate().toString()))
                .build();

        kafkaProducerService.sendEvent("leave-workflow-events", eventDto);
    }
}
