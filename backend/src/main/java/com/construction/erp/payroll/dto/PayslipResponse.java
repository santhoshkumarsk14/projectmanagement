package com.construction.erp.payroll.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayslipResponse {
    private UUID id;
    private LocalDate period;
    private BigDecimal baseSalary;
    private BigDecimal otPay;
    private BigDecimal allowances;
    private BigDecimal deductions;
    private BigDecimal netPay;
    private String status;
}
