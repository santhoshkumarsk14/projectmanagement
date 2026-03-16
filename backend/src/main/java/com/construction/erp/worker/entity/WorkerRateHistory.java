package com.construction.erp.worker.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * WorkerRateHistory Entity
 * Tracks historical pay rates for workers to ensure accurate retroactive
 * calculations
 */
@Entity
@Table(name = "worker_rate_history", indexes = {
        @Index(name = "idx_rate_worker_date", columnList = "worker_id, effective_date")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkerRateHistory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private Worker worker;

    @Column(name = "pay_rate", precision = 10, scale = 2, nullable = false)
    private BigDecimal payRate;

    @Column(name = "effective_date", nullable = false)
    private LocalDate effectiveDate;

    @Column(name = "reason_for_change")
    private String reasonForChange; // e.g., "Annual Increment", "Promotion"

    @Column(name = "changed_by_user_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID changedByUserId;
}
