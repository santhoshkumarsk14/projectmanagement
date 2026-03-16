package com.construction.erp.billing.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.billing.enums.AllowanceType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class AllowanceRequest {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private LocalDate allowanceDate;
    private AllowanceType allowanceType;
    private BigDecimal costAmount;
    private BigDecimal billingAmount;
    private boolean isBillable;
    private String notes;

}
