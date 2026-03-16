package com.construction.erp.notification.config;

import jakarta.mail.MessagingException;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessagePreparator;

import java.io.InputStream;
import java.util.Properties;

/**
 * Mock implementation of JavaMailSender for development/testing.
 * Logs email attempts instead of sending real emails.
 */
@Slf4j
public class MockJavaMailSender implements JavaMailSender {

    private final Session session;

    public MockJavaMailSender() {
        Properties props = new Properties();
        props.setProperty("mail.transport.protocol", "smtp");
        props.setProperty("mail.smtp.host", "localhost");
        props.setProperty("mail.smtp.port", "25");
        this.session = Session.getInstance(props);
    }

    @Override
    public MimeMessage createMimeMessage() {
        return new MimeMessage(session);
    }

    @Override
    public MimeMessage createMimeMessage(InputStream contentStream) {
        try {
            return new MimeMessage(session, contentStream);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to create mime message", e);
        }
    }

    @Override
    public void send(SimpleMailMessage simpleMailMessage) throws MailException {
        log.info("MOCK EMAIL SENT - To: {}, Subject: {}",
                simpleMailMessage.getTo(), simpleMailMessage.getSubject());
    }

    @Override
    public void send(SimpleMailMessage... simpleMailMessages) throws MailException {
        for (SimpleMailMessage message : simpleMailMessages) {
            send(message);
        }
    }

    @Override
    public void send(MimeMessage mimeMessage) throws MailException {
        try {
            Object[] recipients = mimeMessage.getAllRecipients();
            String recipientStr = recipients != null ? recipients.length + " recipients" : "unknown";
            log.info("MOCK EMAIL SENT - To: {}", recipientStr);
        } catch (MessagingException e) {
            log.warn("Could not get recipients", e);
        }
    }

    @Override
    public void send(MimeMessage... mimeMessages) throws MailException {
        for (MimeMessage message : mimeMessages) {
            send(message);
        }
    }

    @Override
    public void send(MimeMessagePreparator mimeMessagePreparator) throws MailException {
        try {
            MimeMessage message = createMimeMessage();
            mimeMessagePreparator.prepare(message);
            send(message);
        } catch (Exception e) {
            log.warn("Failed to prepare/send mock email", e);
        }
    }

    @Override
    public void send(MimeMessagePreparator... mimeMessagePreparators) throws MailException {
        for (MimeMessagePreparator preparator : mimeMessagePreparators) {
            send(preparator);
        }
    }
}
