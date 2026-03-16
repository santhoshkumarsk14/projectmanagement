package com.construction.erp.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Profitability Analysis Response
 * Project-wise profit margins and overall profitability
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfitabilityResponse {
    private List<ProjectProfit> projectProfits;
    private BigDecimal totalRevenue;
    private BigDecimal totalCost;
    private BigDecimal totalProfit;
    private BigDecimal overallMarginPercent;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectProfit {
        private UUID projectId;
        private String projectName;
        private BigDecimal revenue;
        private BigDecimal cost;
        private BigDecimal profit;
        private BigDecimal marginPercent;
    }
}
