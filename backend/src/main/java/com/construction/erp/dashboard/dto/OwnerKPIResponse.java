package com.construction.erp.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Owner KPI Response
 * Strategic KPIs for organization owner
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OwnerKPIResponse {
    private Long totalProjects;
    private Long activeProjects;
    private Long completedProjects;
    private Long onHoldProjects;
    private BigDecimal totalBudget;
    private BigDecimal totalSpent;
    private BigDecimal budgetUtilizationPercent;
}
