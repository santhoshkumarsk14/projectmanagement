package com.construction.erp.report.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientBillingSummaryResponse {
    private String projectName;
    private Integer workerCount;
    private BigDecimal totalRegularHours;
    private BigDecimal totalOtHours;
    private BigDecimal labourBilling;
    private BigDecimal allowanceBilling;
    private BigDecimal totalBilled;
}
