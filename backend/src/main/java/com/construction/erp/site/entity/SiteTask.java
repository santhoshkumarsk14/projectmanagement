package com.construction.erp.site.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * SiteTask Entity — represents a task assigned within a project.
 *
 * Assignment chain:
 * Manager creates task → assigns to Supervisor →
 * Supervisor assigns to Worker → Worker updates status
 */
@Entity
@Table(name = "site_tasks", indexes = {
        @Index(name = "idx_task_project", columnList = "project_id"),
        @Index(name = "idx_task_assigned_to", columnList = "assigned_to_user_id"),
        @Index(name = "idx_task_supervisor", columnList = "supervisor_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SiteTask extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false)
    private String title;

    private String description;

    private String assignedTeam; // e.g., "Team A"

    // Who this task is assigned TO (worker)
    @Column(name = "assigned_to_user_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID assignedToUserId;

    // Who assigned this task (supervisor or manager)
    @Column(name = "assigned_by_user_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID assignedByUserId;

    // The supervising supervisor for this task
    @Column(name = "supervisor_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID supervisorId;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    private TaskStatus status = TaskStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    @Builder.Default
    private TaskPriority priority = TaskPriority.MEDIUM;

    @Builder.Default
    private Integer progressPercentage = 0; // 0-100

    private LocalDate dueDate;

    private LocalDate startDate;

    private LocalDateTime completedAt;

    @Column(length = 1000)
    private String notes;

    @Column(length = 1000)
    private String completionNotes;

    public enum TaskPriority {
        LOW, MEDIUM, HIGH, CRITICAL
    }
}
