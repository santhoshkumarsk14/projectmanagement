package com.construction.erp.milestone.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.milestone.enums.MilestoneStatus;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Milestone Entity
 * Project milestones with budget and timeline tracking
 */
@Entity
@Table(name = "milestones", indexes = {
        @Index(name = "idx_tenant_milestone", columnList = "tenant_id,id"),
        @Index(name = "idx_milestone_project", columnList = "project_id"),
        @Index(name = "idx_milestone_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Milestone extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false, columnDefinition = "CHAR(36)")
    private Project project;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MilestoneStatus status;

    @Column(nullable = false)
    private LocalDate plannedStartDate;

    @Column(nullable = false)
    private LocalDate plannedEndDate;

    @Column
    private LocalDate actualStartDate;

    @Column
    private LocalDate actualEndDate;

    @Column(precision = 15, scale = 2)
    private BigDecimal budgetAllocation;

    @Column(precision = 15, scale = 2)
    private BigDecimal actualCost;

    @Column
    private Integer completionPercentage;

    @Column(name = "assigned_supervisor_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID assignedSupervisorId;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (this.status == null) {
            this.status = MilestoneStatus.PLANNED;
        }
        if (this.completionPercentage == null) {
            this.completionPercentage = 0;
        }
        if (this.actualCost == null) {
            this.actualCost = BigDecimal.ZERO;
        }
    }
}
