package com.construction.erp.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Kafka Configuration for asynchronous messaging.
 * Defines topics for workflows, notifications, and audit logs.
 * Only active when kafka.enabled=true (requires a running Kafka broker).
 */
@Configuration
@ConditionalOnProperty(name = "kafka.enabled", havingValue = "true", matchIfMissing = false)
public class KafkaConfig {

    @Value("${spring.kafka.consumer.group-id:construction-erp-group}")
    private String groupId;

    @Bean
    public NewTopic leaveWorkflowTopic() {
        return TopicBuilder.name("leave-workflow-events")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic notificationsTopic() {
        return TopicBuilder.name("system-notifications")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic auditLogsTopic() {
        return TopicBuilder.name("audit-logs")
                .partitions(5)
                .replicas(1)
                .build();
    }
}
