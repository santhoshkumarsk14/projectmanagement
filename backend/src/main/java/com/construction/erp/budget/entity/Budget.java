package com.construction.erp.budget.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Budget Entity for Project Cost Management
 */
@Entity
@Table(name = "budgets", indexes = {
        @Index(name = "idx_project_id", columnList = "project_id"),
        @Index(name = "idx_budget_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Budget extends BaseEntity {

    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @Column(nullable = false, length = 200)
    private String category; // Labor, Material, Equipment, Subcontractors, etc.

    @Column(precision = 15, scale = 2, nullable = false)
    private BigDecimal plannedAmount;

    @Builder.Default
    @Column(precision = 15, scale = 2)
    private BigDecimal actualAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(precision = 15, scale = 2)
    private BigDecimal variance = BigDecimal.ZERO;

    @Builder.Default
    @Column(precision = 5, scale = 2)
    private BigDecimal variancePercentage = BigDecimal.ZERO;

    @Column(length = 500)
    private String notes;

    @Column(name = "approved_by_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedById;

    @Column(name = "budget_date")
    private java.time.LocalDate budgetDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private com.construction.erp.budget.enums.BudgetStatus status;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (actualAmount == null) {
            actualAmount = BigDecimal.ZERO;
        }
        calculateVariance();
    }

    @PreUpdate
    protected void onUpdate() {
        super.onUpdate();
        calculateVariance();
    }

    private void calculateVariance() {
        if (plannedAmount != null && actualAmount != null) {
            variance = actualAmount.subtract(plannedAmount);
            if (plannedAmount.compareTo(BigDecimal.ZERO) != 0) {
                variancePercentage = variance.divide(plannedAmount, 4, java.math.RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100"));
            }
        }
    }
}
