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
public class OTSummaryReportResponse {
    private String workerName;
    private String projectName;
    private Double weekdayOt;
    private Double restDayOt;
    private Double holidayOt;
    private Double totalOtHours;
    private BigDecimal otCost;
}
