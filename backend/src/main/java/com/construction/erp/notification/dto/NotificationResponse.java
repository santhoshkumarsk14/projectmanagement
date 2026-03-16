package com.construction.erp.notification.dto;

import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Notification Response DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationResponse {
    private String id;
    private String title;
    private String message;
    private NotificationType type;
    private NotificationPriority priority;
    private Boolean isRead;
    private LocalDateTime readAt;
    private String actionUrl;
    private String entityType;
    private String entityId;
    private String category;
    private LocalDateTime createdAt;
}
