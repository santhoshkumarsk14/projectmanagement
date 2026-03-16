package com.construction.erp.dashboard.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class OwnerDashboardStats {
    private long totalProjects;
    private long activeProjects;
    private long delayedProjects;
    private BigDecimal totalBudget;
    private BigDecimal totalSpent;
    private long totalEmployees;
    private BigDecimal totalInventoryValue;
    private long pendingBudgetRequests;
    private CashSummary cashSummary;

    @Data
    @Builder
    public static class CashSummary {
        private BigDecimal cashOnHand;
        private BigDecimal monthlyBurn;
        private double runwayMonths;
        private BigDecimal receivablesTotal;
        private BigDecimal payablesTotal;
    }
}
