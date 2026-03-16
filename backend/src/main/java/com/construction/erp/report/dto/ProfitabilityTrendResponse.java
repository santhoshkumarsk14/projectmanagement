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
public class ProfitabilityTrendResponse {
    private String month;
    private BigDecimal revenue;
    private BigDecimal cost;
    private BigDecimal profit;
    private Double margin;
}
