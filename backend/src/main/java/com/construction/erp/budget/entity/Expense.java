package com.construction.erp.budget.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Expense Entity for tracking project expenditures
 */
@Entity
@Table(name = "expenses", indexes = {
        @Index(name = "idx_project_expense", columnList = "project_id"),
        @Index(name = "idx_budget_expense", columnList = "budget_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Expense extends BaseEntity {

    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID budgetId;

    @Column(nullable = false, length = 200)
    private String description;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(precision = 15, scale = 2, nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    private LocalDate expenseDate;

    @Column(length = 200)
    private String vendor;

    @Column(length = 100)
    private String invoiceNumber;

    @Column(length = 500)
    private String receiptUrl;

    @Builder.Default
    @Column(nullable = false)
    private Boolean approved = false;

    @Builder.Default
    @Column(nullable = false)
    private Boolean isPaid = false;

    @Column
    private LocalDate paidDate;

    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedBy;

    @Column
    private LocalDate approvedDate;

    @Column(length = 500)
    private String notes;
}
