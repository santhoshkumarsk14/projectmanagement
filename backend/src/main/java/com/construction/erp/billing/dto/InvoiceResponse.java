package com.construction.erp.billing.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.billing.enums.PaymentStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class InvoiceResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    private String invoiceNo;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID billingId;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID clientId;
    private String clientName;
    private LocalDate invoiceDate;
    private LocalDate dueDate;
    private BigDecimal totalAmount;
    private BigDecimal amountDue;
    private BigDecimal amountPaid;
    private PaymentStatus paymentStatus;
    private String notes;
}
