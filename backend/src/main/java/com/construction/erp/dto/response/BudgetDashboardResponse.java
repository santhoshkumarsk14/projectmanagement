package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Budget dashboard with variance tracking
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetDashboardResponse {
    private BigDecimal totalBudgeted;
    private BigDecimal totalSpent;
    private BigDecimal totalRemaining;
    private Double utilizationPercentage; // (spent / budgeted) * 100
    private Integer projectsOverBudget;
    private Integer projectsOnTrack;
    private Integer projectsUnderBudget;
    
    private List<ProjectBudgetSummary> projectSummaries;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectBudgetSummary {
        private java.util.UUID projectId;
        private String projectName;
        private BigDecimal budgeted;
        private BigDecimal spent;
        private BigDecimal variance; // budgeted - spent
        private Double variancePercentage; // (variance / budgeted) * 100
        private String status; // OVER_BUDGET, ON_TRACK, UNDER_BUDGET
    }
}
