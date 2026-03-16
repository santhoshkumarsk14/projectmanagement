package com.construction.erp.billing.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.billing.enums.BillingStatus;
import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "billing_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Billing extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "billing_period_start", nullable = false)
    private LocalDate periodStart;

    @Column(name = "billing_period_end", nullable = false)
    private LocalDate periodEnd;

    @Builder.Default
    @Column(name = "billing_date", nullable = false)
    private LocalDate billingDate = LocalDate.now();

    @Column(name = "total_regular_hours", precision = 10, scale = 2)
    private BigDecimal totalRegularHours;

    @Column(name = "total_ot_hours", precision = 10, scale = 2)
    private BigDecimal totalOtHours;

    @Column(name = "total_labour_billing", precision = 15, scale = 2)
    private BigDecimal totalLabourBilling;

    @Column(name = "total_allowance_billing", precision = 15, scale = 2)
    private BigDecimal totalAllowanceBilling;

    @Column(name = "subtotal", precision = 15, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "tax_rate", precision = 5, scale = 4)
    private BigDecimal taxRate; // e.g. 0.06

    @Column(name = "tax_amount", precision = 15, scale = 2)
    private BigDecimal taxAmount;

    @Column(name = "grand_total", precision = 15, scale = 2)
    private BigDecimal grandTotal;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private BillingStatus status;

    @Column(name = "generated_by")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID generatedBy;
}
