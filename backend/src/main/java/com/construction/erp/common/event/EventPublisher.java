package com.construction.erp.common.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * Event Publisher
 * Publishes domain events for loose coupling between components
 * Uses Spring's ApplicationEventPublisher for event handling
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EventPublisher {

    private final ApplicationEventPublisher applicationEventPublisher;

    /**
     * Publish domain event synchronously
     */
    public void publish(DomainEvent event) {
        log.info("Publishing event: {} (ID: {})", event.getEventType(), event.getEventId());
        try {
            applicationEventPublisher.publishEvent(event);
            log.debug("Event published successfully: {}", event.getEventId());
        } catch (Exception e) {
            log.error("Failed to publish event: {}. Error: {}", event.getEventId(), e.getMessage(), e);
        }
    }

    /**
     * Publish domain event asynchronously
     * Does not block the calling thread
     */
    @Async
    public void publishAsync(DomainEvent event) {
        log.info("Publishing event asynchronously: {} (ID: {})", event.getEventType(), event.getEventId());
        try {
            applicationEventPublisher.publishEvent(event);
            log.debug("Async event published successfully: {}", event.getEventId());
        } catch (Exception e) {
            log.error("Failed to publish async event: {}. Error: {}", event.getEventId(), e.getMessage(), e);
        }
    }

    /**
     * Publish multiple events
     */
    public void publishAll(DomainEvent... events) {
        log.info("Publishing {} events", events.length);
        for (DomainEvent event : events) {
            publish(event);
        }
    }

    /**
     * Publish multiple events asynchronously
     */
    @Async
    public void publishAllAsync(DomainEvent... events) {
        log.info("Publishing {} events asynchronously", events.length);
        for (DomainEvent event : events) {
            publishAsync(event);
        }
    }
}
