package com.construction.erp.contract.entity;

import com.construction.erp.client.entity.Client;
import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Contract Entity
 * Represents the agreement between client and company with rate terms
 */
@Entity
@Table(name = "contracts", indexes = {
        @Index(name = "idx_tenant_contract", columnList = "tenant_id,id"),
        @Index(name = "idx_contract_client", columnList = "client_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contract extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @Column(name = "contract_name", nullable = false, length = 255)
    private String contractName;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "basic_rate", precision = 15, scale = 2)
    private BigDecimal basicRate;

    @Column(name = "contract_value", precision = 15, scale = 2)
    private BigDecimal contractValue;

    @Column(name = "weekday_ot_multiplier", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal weekdayOtMultiplier = new BigDecimal("1.50");

    @Column(name = "rest_day_multiplier", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal restDayMultiplier = new BigDecimal("2.00");

    @Column(name = "public_holiday_multiplier", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal publicHolidayMultiplier = new BigDecimal("2.00");

    @Column(name = "public_holiday_ot_multiplier", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal publicHolidayOtMultiplier = new BigDecimal("3.00");

    @Column(name = "rest_day_holiday_multiplier", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal restDayHolidayMultiplier = new BigDecimal("3.00");

    @OneToMany(mappedBy = "contract", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private java.util.List<ContractRate> contractRates;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_contract_id")
    private Contract parentContract;

    @Column(name = "document_path", length = 500)
    private String documentPath;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ContractStatus status;

    public enum ContractStatus {
        DRAFT,
        ACTIVE,
        EXPIRED,
        TERMINATED
    }

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (status == null) {
            status = ContractStatus.DRAFT;
        }
    }
}
