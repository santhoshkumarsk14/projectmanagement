package com.construction.erp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration;
import org.springframework.boot.autoconfigure.data.redis.RedisRepositoriesAutoConfiguration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Main Application Entry Point for Construction ERP System
 * 
 * Redis auto-config excluded because cache.type=simple (no Redis needed for dev).
 * Kafka auto-config excluded because KAFKA_ENABLED defaults to false (no broker in dev).
 * 
 * @EnableJpaRepositories - Explicitly configures JPA repositories for strict mode
 * @EnableAsync - Enables asynchronous method execution
 * @EnableScheduling - Enables scheduled tasks for compliance reminders
 */
@SpringBootApplication(exclude = {
    RedisAutoConfiguration.class,
    RedisRepositoriesAutoConfiguration.class
})
@EnableJpaRepositories(basePackages = "com.construction.erp")
@EnableAsync
@EnableScheduling
public class ConstructionErpApplication {

    public static void main(String[] args) {
        SpringApplication.run(ConstructionErpApplication.class, args);
        System.out.println("🏗️  Construction ERP Backend Started Successfully!");
    }
}
