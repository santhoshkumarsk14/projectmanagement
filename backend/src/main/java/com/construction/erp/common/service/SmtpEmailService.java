package com.construction.erp.common.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

/**
 * Production Email Service using real SMTP/JavaMailSender.
 * Active only in production profile.
 */
@Profile("prod")
@Service
@RequiredArgsConstructor
@Slf4j
public class SmtpEmailService implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendActivationEmail(String toEmail, String organizationName, String activationToken) {
        String activationLink = System.getenv("APP_BASE_URL") != null
                ? System.getenv("APP_BASE_URL") + "/activate-account?token=" + activationToken
                : "http://localhost:5173/activate-account?token=" + activationToken;

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Activate your account for " + organizationName);
            helper.setText(String.format(
                    "<html><body>"
                            + "<h2>Welcome to %s</h2>"
                            + "<p>Your organization has been created successfully.</p>"
                            + "<p>Please click the link below to set your password and activate your account:</p>"
                            + "<p><a href=\"%s\">Activate Account</a></p>"
                            + "<p>This link will expire in 24 hours.</p>"
                            + "</body></html>",
                    organizationName, activationLink), true);

            mailSender.send(message);
            log.info("Activation email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send activation email to {}: {}", toEmail, e.getMessage());
            // Don't throw - email failure shouldn't block onboarding
        }
    }
}
