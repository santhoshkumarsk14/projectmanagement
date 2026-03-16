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
public class ProjectLabourCostReportResponse {
    private String workerName;
    private String role;
    private Double totalRegularHours;
    private Double totalOtHours;
    private BigDecimal costRate;
    private BigDecimal totalCost;
}
