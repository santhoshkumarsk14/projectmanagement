package com.construction.erp.billing.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.billing.enums.BillingStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class BillingResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String projectName;
    private LocalDate periodStart;
    private LocalDate periodEnd;
    private BigDecimal totalRegularHours;
    private BigDecimal totalOtHours;
    private BigDecimal totalLabourBilling;
    private BigDecimal totalAllowanceBilling;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal grandTotal;
    private BillingStatus status;
}
