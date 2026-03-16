package com.construction.erp.common.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

/**
 * Mock Email Service for development and testing.
 * Only active when 'dev' profile is enabled OR when no SMTP config is present.
 */
@Profile({"dev", "default"})
@Service
@Slf4j
public class MockEmailService implements EmailService {

    public void sendActivationEmail(String toEmail, String organizationName, String activationToken) {
        String activationLink = "http://localhost:5173/activate-account?token=" + activationToken;

        log.info("=======================================================================");
        log.info("MOCK EMAIL SENT");
        log.info("To: {}", toEmail);
        log.info("Subject: Activate your account for {}", organizationName);
        log.info("Body:");
        log.info("Hello,");
        log.info("Your organization '{}' has been created.", organizationName);
        log.info("Please click the link below to set your password and activate your account:");
        log.info(activationLink);
        log.info("This link will expire in 24 hours.");
        log.info("=======================================================================");
    }
}
