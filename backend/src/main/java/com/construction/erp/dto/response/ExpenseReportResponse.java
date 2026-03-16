package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Detailed expense entry for reports
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseReportResponse {
    private java.util.UUID expenseId;
    private LocalDate expenseDate;
    private String category; // MATERIALS, LABOR, EQUIPMENT, SUBCONTRACTOR, OVERHEAD
    private String description;
    private BigDecimal amount;
    private String projectName;
    private String vendor;
    private String paymentMethod;
    private String paymentStatus; // PENDING, PAID, OVERDUE
}
