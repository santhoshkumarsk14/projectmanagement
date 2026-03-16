package com.construction.erp.billing.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Data;
import java.math.BigDecimal;
import java.util.UUID;

@Data
public class CreditNoteRequest {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID invoiceId;
    private String reason;
    private BigDecimal amount;
}
