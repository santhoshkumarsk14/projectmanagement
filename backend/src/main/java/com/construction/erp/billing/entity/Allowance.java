package com.construction.erp.billing.entity;

import com.construction.erp.billing.enums.AllowanceType;
import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import com.construction.erp.worker.entity.Worker;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "allowances")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Allowance extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private Worker worker;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "allowance_date", nullable = false)
    private LocalDate allowanceDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "allowance_type", nullable = false)
    private AllowanceType allowanceType;

    @Column(name = "cost_amount", precision = 15, scale = 2)
    private BigDecimal costAmount;

    @Column(name = "billing_amount", precision = 15, scale = 2)
    private BigDecimal billingAmount;

    @Column(name = "is_billable")
    private boolean isBillable;

    @Column(name = "notes", length = 500)
    private String notes;

}
