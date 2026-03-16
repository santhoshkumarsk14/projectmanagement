package com.construction.erp.notification.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "notification_preferences")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "email_enabled")
    @Builder.Default
    private boolean emailEnabled = true;

    @Column(name = "push_enabled")
    @Builder.Default
    private boolean pushEnabled = true;

    @Column(name = "sms_enabled")
    @Builder.Default
    private boolean smsEnabled = false;

    @Column(name = "task_assignments")
    @Builder.Default
    private boolean taskAssignments = true;

    @Column(name = "project_updates")
    @Builder.Default
    private boolean projectUpdates = true;

    @Column(name = "mentions")
    @Builder.Default
    private boolean mentions = true;

    @Column(name = "deadline_reminders")
    @Builder.Default
    private boolean deadlineReminders = true;

    @Column(name = "security_alerts")
    @Builder.Default
    private boolean securityAlerts = true;



    @Column(name = "tenant_id", nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
