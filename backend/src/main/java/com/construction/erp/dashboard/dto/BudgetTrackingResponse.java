package com.construction.erp.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Budget Tracking Response
 * Budget overview for organization owner
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetTrackingResponse {
    private BigDecimal totalApprovedBudgets;
    private BigDecimal totalDisbursed;
    private BigDecimal totalSpent;
    private Integer pendingRequests;
    private BigDecimal variancePercent;
}
