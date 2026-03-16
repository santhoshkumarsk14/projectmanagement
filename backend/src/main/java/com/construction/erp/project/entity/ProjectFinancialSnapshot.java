package com.construction.erp.project.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * ProjectFinancialSnapshot Entity
 * Captures the financial state of a project at the end of a month.
 * Used for fast, immutable trend reporting (Profitability over time).
 */
@Entity
@Table(name = "project_financial_snapshots", indexes = {
        @Index(name = "idx_snapshot_project_month", columnList = "project_id, snapshot_month")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectFinancialSnapshot extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "snapshot_month", nullable = false)
    private LocalDate snapshotMonth; // First day of the month (e.g., 2023-10-01)

    @Column(name = "total_revenue", precision = 15, scale = 2)
    private BigDecimal totalRevenue;

    @Column(name = "total_cost", precision = 15, scale = 2)
    private BigDecimal totalCost;

    @Column(name = "net_profit", precision = 15, scale = 2)
    private BigDecimal netProfit;

    @Column(name = "profit_margin", precision = 5, scale = 2)
    private BigDecimal profitMargin;

    @Column(name = "snapshot_data", columnDefinition = "TEXT")
    private String snapshotData; // JSON or details if needed for deep dive
}
