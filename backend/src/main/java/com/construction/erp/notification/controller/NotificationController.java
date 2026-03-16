package com.construction.erp.notification.controller;

import com.construction.erp.notification.dto.NotificationResponse;
import com.construction.erp.notification.service.NotificationService;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Notification Controller
 * REST API endpoints for notifications
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    /**
     * GET /api/notifications - Get user notifications with pagination
     */
    @GetMapping
    @RequireCapability(Capability.NOTIFICATION_VIEW)
    public ResponseEntity<Page<NotificationResponse>> getUserNotifications(
            Principal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        String userId = getUserId(principal);
        Pageable pageable = PageRequest.of(page, size);
        Page<NotificationResponse> notifications = notificationService.getUserNotifications(userId, pageable);
        return ResponseEntity.ok(notifications);
    }

    /**
     * GET /api/notifications/unread - Get unread notifications
     */
    @GetMapping("/unread")
    @RequireCapability(Capability.NOTIFICATION_VIEW)
    public ResponseEntity<List<NotificationResponse>> getUnreadNotifications(Principal principal) {
        String userId = getUserId(principal);
        List<NotificationResponse> notifications = notificationService.getUnreadNotifications(userId);
        return ResponseEntity.ok(notifications);
    }

    /**
     * GET /api/notifications/unread-count - Get unread notification count
     */
    @GetMapping("/unread-count")
    @RequireCapability(Capability.NOTIFICATION_VIEW)
    public ResponseEntity<Map<String, Long>> getUnreadCount(Principal principal) {
        String userId = getUserId(principal);
        long count = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    /**
     * PUT /api/notifications/{id}/read - Mark notification as read
     */
    @PutMapping("/{id}/read")
    @RequireCapability(Capability.NOTIFICATION_MANAGE)
    public ResponseEntity<NotificationResponse> markAsRead(
            Principal principal,
            @PathVariable UUID id) {

        String userId = getUserId(principal);
        NotificationResponse notification = notificationService.markAsRead(id, userId);
        return ResponseEntity.ok(notification);
    }

    /**
     * PUT /api/notifications/mark-all-read - Mark all notifications as read
     */
    @PutMapping("/mark-all-read")
    @RequireCapability(Capability.NOTIFICATION_MANAGE)
    public ResponseEntity<Void> markAllAsRead(Principal principal) {
        String userId = getUserId(principal);
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    /**
     * DELETE /api/notifications/{id} - Delete notification
     */
    @DeleteMapping("/{id}")
    @RequireCapability(Capability.NOTIFICATION_MANAGE)
    public ResponseEntity<Void> deleteNotification(
            Principal principal,
            @PathVariable UUID id) {

        String userId = getUserId(principal);
        notificationService.deleteNotification(id, userId);
        return ResponseEntity.noContent().build();
    }

    private String getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"))
                .getId().toString();
    }
}
