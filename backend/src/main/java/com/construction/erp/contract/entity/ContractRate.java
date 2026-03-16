package com.construction.erp.contract.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.worker.entity.WorkerCategory;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "contract_rates", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "contract_id", "category_id" })
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContractRate extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contract_id", nullable = false)
    private Contract contract;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private WorkerCategory workerCategory;

    @Column(name = "rate", precision = 15, scale = 2, nullable = false)
    private BigDecimal rate;

    @Column(name = "ot_multiplier", precision = 5, scale = 2)
    private BigDecimal otMultiplier; // Optional override per category
}
