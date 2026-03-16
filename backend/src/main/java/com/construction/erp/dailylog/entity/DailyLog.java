package com.construction.erp.dailylog.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Daily Log Entity
 * Site supervisors record daily activities, progress, and issues
 */
@Entity
@Table(name = "daily_logs", indexes = {
        @Index(name = "idx_tenant_daily_log", columnList = "tenant_id,id"),
        @Index(name = "idx_daily_log_project", columnList = "project_id"),
        @Index(name = "idx_daily_log_date", columnList = "log_date")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyLog extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false, columnDefinition = "CHAR(36)")
    private Project project;

    @Column(nullable = false)
    private LocalDate logDate;

    @Column(name = "supervisor_id", nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID supervisorId;

    @Column(columnDefinition = "TEXT")
    private String workCompleted;

    @Column(columnDefinition = "TEXT")
    private String materialsUsed;

    @Column(columnDefinition = "TEXT")
    private String equipmentUsed;

    @Column
    private Integer workersPresent;

    @Column(columnDefinition = "TEXT")
    private String safetyIncidents;

    @Column(columnDefinition = "TEXT")
    private String weatherConditions;

    @Column(columnDefinition = "TEXT")
    private String issues;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (this.logDate == null) {
            this.logDate = LocalDate.now();
        }
    }
}
