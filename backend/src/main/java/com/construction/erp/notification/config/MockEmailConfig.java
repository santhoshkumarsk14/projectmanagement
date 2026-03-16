package com.construction.erp.notification.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.mail.javamail.JavaMailSender;

import org.springframework.context.annotation.Profile;

/**
 * Mock email configuration for development/testing.
 * Provides a dummy JavaMailSender bean when no real mail server is configured.
 * Only active when 'dev' profile is enabled.
 */
@Profile("dev")
@Configuration
public class MockEmailConfig {

    @Bean
    @Primary
    public JavaMailSender mockJavaMailSender() {
        // Return a mock sender that logs instead of sending emails
        return new MockJavaMailSender();
    }
}
