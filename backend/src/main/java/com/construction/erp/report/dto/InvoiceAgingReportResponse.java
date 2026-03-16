package com.construction.erp.report.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceAgingReportResponse {
    private String invoiceNo;
    private String clientName;
    private LocalDate invoiceDate;
    private LocalDate dueDate;
    private BigDecimal amount;
    private BigDecimal paid;
    private BigDecimal outstanding;
    private Long daysOverdue;
    private String agingBucket; // e.g. "0-30", "31-60", "61-90", "90+"
}
