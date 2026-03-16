package com.construction.erp.common.messaging;

import com.construction.erp.common.messaging.dto.EventDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

/**
 * Service to dispatch events to Kafka topics.
 * When kafka.enabled=false, events are logged but not sent to avoid blocking on unavailable brokers.
 */
@Service
@Slf4j
public class KafkaProducerService {

    private final KafkaTemplate<String, EventDTO> kafkaTemplate;
    private final boolean kafkaEnabled;

    public KafkaProducerService(
            KafkaTemplate<String, EventDTO> kafkaTemplate,
            @Value("${kafka.enabled:false}") boolean kafkaEnabled) {
        this.kafkaTemplate = kafkaTemplate;
        this.kafkaEnabled = kafkaEnabled;
    }

    public void sendEvent(String topic, EventDTO event) {
        if (!kafkaEnabled) {
            log.debug("Kafka disabled — skipping event: {} to topic: {}", event.getEventType(), topic);
            return;
        }
        log.info("Sending Kafka event: {} to topic: {}", event.getEventType(), topic);
        kafkaTemplate.send(topic, event.getEventId() != null ? event.getEventId() : event.getEventType(), event);
    }
}
