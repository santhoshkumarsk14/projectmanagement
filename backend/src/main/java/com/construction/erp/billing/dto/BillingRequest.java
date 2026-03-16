package com.construction.erp.billing.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Data;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class BillingRequest {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private LocalDate periodStart;
    private LocalDate periodEnd;
}
