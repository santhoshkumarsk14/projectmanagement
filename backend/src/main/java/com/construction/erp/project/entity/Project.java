package com.construction.erp.project.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.enums.ProjectStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;

import com.construction.erp.employee.entity.Employee;

/**
 * Project Entity
 * Core entity for construction project management
 */
@Entity
@Table(name = "projects", indexes = {
        @Index(name = "idx_tenant_project", columnList = "tenant_id,id"),
        @Index(name = "idx_project_status", columnList = "status"),
        @Index(name = "idx_project_assigned_pm", columnList = "assigned_pm_id"),
        @Index(name = "idx_project_supervisor", columnList = "supervisor_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 100)
    private String projectCode;

    @Column(length = 500)
    private String location;

    // Geographic coordinates for weather API
    @Column
    private Double latitude;

    @Column
    private Double longitude;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contract_id", columnDefinition = "CHAR(36)")
    private com.construction.erp.contract.entity.Contract contract;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", columnDefinition = "CHAR(36)")
    private com.construction.erp.organization.entity.Company company;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ProjectStatus status;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column
    private LocalDate plannedEndDate;

    @Column
    private LocalDate actualEndDate;

    @Column(name = "headcount_required")
    private Integer headcountRequired;

    /**
     * Total Revenue Budget (Contract Value). What we expect to bill the client.
     */
    @Column(name = "total_revenue_budget", precision = 15, scale = 2)
    private BigDecimal revenueBudget;

    /**
     * Total Cost Budget (Expense Limit). What we plan to spend (labor, material,
     * etc).
     * 
     * @deprecated Use revenueBudget or costBudget explicitly. Kept for legacy
     *             support.
     */
    @Deprecated
    @Column(name = "total_budget", precision = 15, scale = 2)
    private BigDecimal totalBudget;

    @Column(name = "total_cost_budget", precision = 15, scale = 2)
    private BigDecimal costBudget;

    @Builder.Default
    @Column(precision = 15, scale = 2)
    private BigDecimal actualCost = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "currency_code", length = 3)
    private String currencyCode = "MYR";

    // Progress tracking (percentage)
    @Builder.Default
    @Column(precision = 5, scale = 2)
    private BigDecimal progressPercentage = BigDecimal.ZERO;

    // Supervisor / Project Manager
    @Column(name = "supervisor_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID supervisorId;

    @Column(name = "assigned_pm_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID assignedPmId;

    @Column(name = "approved_by_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedById;

    @Column(name = "rejected_by_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID rejectedById;

    @Column(columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(columnDefinition = "TEXT")
    private String notes;

    // Compliance flags
    @Builder.Default
    @Column
    private Boolean complianceChecked = false;

    @Column(length = 500)
    private String complianceNotes;

    // Many-to-Many relationship with Employees
    @ManyToMany
    @JoinTable(name = "project_employees", joinColumns = @JoinColumn(name = "project_id", columnDefinition = "CHAR(36)"), inverseJoinColumns = @JoinColumn(name = "employee_id", columnDefinition = "CHAR(36)"))
    private Set<Employee> assignedEmployees;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (status == null) {
            status = ProjectStatus.DRAFT; // Blueprint: All projects start in DRAFT
        }
        if (actualCost == null) {
            actualCost = BigDecimal.ZERO;
        }
        if (progressPercentage == null) {
            progressPercentage = BigDecimal.ZERO;
        }
        if (complianceChecked == null) {
            complianceChecked = false;
        }
        // Set default coordinates based on location if not provided
        if (latitude == null || longitude == null) {
            // Default to Singapore if no coordinates provided
            latitude = 1.3521;
            longitude = 103.8198;
        }
    }
}
