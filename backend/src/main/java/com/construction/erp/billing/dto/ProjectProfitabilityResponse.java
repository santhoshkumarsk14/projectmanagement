package com.construction.erp.billing.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class ProjectProfitabilityResponse {
    private BigDecimal totalRevenue;
    private BigDecimal totalLabourCost;
    private BigDecimal totalAllowanceCost;
    private BigDecimal grossProfit;
    private BigDecimal marginPercentage;
    private BigDecimal budgetUtilisation;
    private BigDecimal plannedBudget;
}
