package com.construction.erp.notification.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.auth.entity.User;
import com.construction.erp.notification.dto.NotificationResponse;
import com.construction.erp.notification.entity.Notification;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.repository.NotificationRepository;
import com.construction.erp.notification.repository.NotificationPreferenceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Notification Service
 * Handles notification creation and delivery
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationPreferenceRepository preferenceRepository;
    private final EmailService emailService;
    private final com.construction.erp.auth.repository.UserRepository userRepository;
    private final ModelMapper modelMapper = new ModelMapper();

    /**
     * Create and send notification to a user
     */
    @Transactional
    public NotificationResponse createNotification(
            String userId,
            UUID tenantId,
            String title,
            String message,
            NotificationType type,
            NotificationPriority priority,
            String actionUrl,
            String category) {

        log.info("Creating notification for user: {}, type: {}", userId, type);

        Notification notification = Notification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .type(type)
                .priority(priority != null ? priority : NotificationPriority.NORMAL)
                .actionUrl(actionUrl)
                .category(category)
                .isRead(false)
                .build();

        notification.setTenantId(tenantId);
        Notification savedNotification = notificationRepository.save(notification);

        // Send real-time notification via WebSocket
        NotificationResponse response = mapToResponse(savedNotification);
        sendRealTimeNotification(userId, response);

        // Check preferences and send Email/Push
        handleExternalNotifications(userId, tenantId, title, message, category);

        log.info("Created and sent notification: {}", savedNotification.getId());
        return response;
    }

    /**
     * Notify all users with a specific role
     */
    @Transactional
    public void notifyAllByRole(
            UUID tenantId,
            com.construction.erp.auth.enums.UserRole role,
            String title,
            String message,
            NotificationType type,
            NotificationPriority priority,
            String category,
            String actionUrl) {

        log.info("Broadcasting notification to all {} in tenant {}", role, tenantId);

        List<User> users = userRepository.findByTenantIdAndRoleAndIsDeletedFalse(tenantId, role);

        for (User user : users) {
            createNotification(
                    user.getId().toString(),
                    tenantId,
                    title,
                    message,
                    type,
                    priority,
                    actionUrl,
                    category);
        }
    }

    private void handleExternalNotifications(String userId, UUID tenantId, String title, String message,
            String category) {
        try {
            com.construction.erp.notification.entity.NotificationPreference pref = preferenceRepository
                    .findByUserIdAndTenantId(UUID.fromString(userId), tenantId)
                    .orElse(null);

            if (pref == null) {
                return; // No preferences found, skip external notifications
            }

            // Check if category is enabled
            boolean categoryEnabled = isCategoryEnabled(pref, category);

            if (categoryEnabled) {
                // Send Email
                if (pref.isEmailEnabled()) {
                    userRepository.findById(UUID.fromString(userId)).ifPresent(user -> {
                        emailService.sendEmail(user.getEmail(), title, message);
                    });
                }

                // Send Push (Placeholder)
                if (pref.isPushEnabled()) {
                    log.debug("Push notification would be sent to user {}", userId);
                }
            }

        } catch (Exception e) {
            log.error("Failed to handle external notifications for user: {}", userId, e);
        }
    }

    private boolean isCategoryEnabled(com.construction.erp.notification.entity.NotificationPreference pref,
            String category) {
        if (category == null)
            return true; // Default to true if no category

        return switch (category.toUpperCase()) {
            case "TASK", "ASSIGNMENT" -> pref.isTaskAssignments();
            case "PROJECT", "MILESTONE" -> pref.isProjectUpdates();
            case "MENTION" -> pref.isMentions();
            case "DEADLINE", "REMINDER" -> pref.isDeadlineReminders();
            case "SECURITY", "ALERT" -> pref.isSecurityAlerts();
            default -> true;
        };
    }

    /**
     * Get user notifications with pagination
     */
    public Page<NotificationResponse> getUserNotifications(String userId, Pageable pageable) {
        log.debug("Fetching notifications for user: {}", userId);
        return notificationRepository.findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(userId, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Get unread notifications
     */
    public List<NotificationResponse> getUnreadNotifications(String userId) {
        log.debug("Fetching unread notifications for user: {}", userId);
        return notificationRepository.findByUserIdAndIsReadFalseAndIsDeletedFalseOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get unread notification count
     */
    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndIsReadFalseAndIsDeletedFalse(userId);
    }

    /**
     * Mark notification as read
     */
    @Transactional
    public NotificationResponse markAsRead(UUID notificationId, String userId) {
        log.debug("Marking notification as read: {}", notificationId);

        Notification notification = notificationRepository.findById(notificationId)
                .filter(n -> n.getUserId().equals(userId) && !n.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        notification.markAsRead();
        Notification updatedNotification = notificationRepository.save(notification);

        return mapToResponse(updatedNotification);
    }

    /**
     * Mark all notifications as read for a user
     */
    @Transactional
    public void markAllAsRead(String userId) {
        log.info("Marking all notifications as read for user: {}", userId);

        List<Notification> unreadNotifications = notificationRepository
                .findByUserIdAndIsReadFalseAndIsDeletedFalseOrderByCreatedAtDesc(userId);

        unreadNotifications.forEach(Notification::markAsRead);
        notificationRepository.saveAll(unreadNotifications);
    }

    /**
     * Delete notification
     */
    @Transactional
    public void deleteNotification(UUID notificationId, String userId) {
        log.info("Deleting notification: {}", notificationId);

        Notification notification = notificationRepository.findById(notificationId)
                .filter(n -> n.getUserId().equals(userId) && !n.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        notification.setIsDeleted(true);
        notificationRepository.save(notification);
    }

    /**
     * Send real-time notification via WebSocket
     */
    private void sendRealTimeNotification(String userId, NotificationResponse notification) {
        try {
            // Send to specific user
            messagingTemplate.convertAndSendToUser(
                    userId,
                    "/queue/notifications",
                    notification);
            log.debug("Sent real-time notification to user: {}", userId);
        } catch (Exception e) {
            log.error("Failed to send real-time notification to user: {}", userId, e);
        }
    }

    /**
     * Broadcast notification to all users in tenant
     */
    public void broadcastNotification(UUID tenantId, NotificationResponse notification) {
        try {
            messagingTemplate.convertAndSend(
                    "/topic/notifications/" + tenantId,
                    notification);
            log.debug("Broadcast notification to tenant: {}", tenantId);
        } catch (Exception e) {
            log.error("Failed to broadcast notification to tenant: {}", tenantId, e);
        }
    }

    /**
     * Send notification to all users with a given role name (String)
     */
    @Transactional
    public void sendNotification(UUID tenantId, String roleName, String title, String message,
            NotificationType type, NotificationPriority priority) {
        try {
            List<User> users = userRepository.findByTenantIdAndRoleNameAndIsDeletedFalse(tenantId, roleName);
            if (users == null || users.isEmpty()) {
                // fallback: notify all in tenant
                users = userRepository.findByTenantId(tenantId);
            }
            for (User user : users) {
                createNotification(user.getId().toString(), tenantId, title, message, type, priority, null, null);
            }
        } catch (Exception e) {
            log.warn("sendNotification to role {} failed: {}", roleName, e.getMessage());
        }
    }

    /**
     * Send notification to a specific user by UUID
     */
    @Transactional
    public void sendNotification(UUID tenantId, UUID userId, String title, String message,
            NotificationType type, NotificationPriority priority) {
        try {
            createNotification(userId.toString(), tenantId, title, message, type, priority, null, null);
        } catch (Exception e) {
            log.warn("sendNotification to user {} failed: {}", userId, e.getMessage());
        }
    }

    /**
     * Map Notification entity to NotificationResponse DTO
     */
    private NotificationResponse mapToResponse(Notification notification) {
        NotificationResponse response = modelMapper.map(notification, NotificationResponse.class);
        response.setId(notification.getId().toString());
        return response;
    }
}
