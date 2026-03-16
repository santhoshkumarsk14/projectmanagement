package com.construction.erp.common.service;

/**
 * Email Service interface for sending transactional emails.
 * Implementations: MockEmailService (dev), SmtpEmailService (prod).
 */
public interface EmailService {
    void sendActivationEmail(String toEmail, String organizationName, String activationToken);
}
