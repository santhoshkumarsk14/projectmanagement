package com.construction.erp.billing.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.worker.entity.Worker;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillingDetail extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "billing_id", nullable = false)
    private Billing billing;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private Worker worker;

    @Column(name = "regular_hours", precision = 10, scale = 2)
    private BigDecimal regularHours;

    @Column(name = "ot_hours", precision = 10, scale = 2)
    private BigDecimal otHours;

    @Column(name = "billing_rate", precision = 15, scale = 2)
    private BigDecimal billingRateSnapshot;

    @Column(name = "ot_multiplier", precision = 5, scale = 2)
    private BigDecimal otMultiplierSnapshot; // e.g., 1.5, 2.0

    @Column(name = "allowance_amount", precision = 15, scale = 2)
    private BigDecimal allowanceSnapshot;

    @Column(name = "total_amount", precision = 15, scale = 2)
    private BigDecimal totalAmount;
}
