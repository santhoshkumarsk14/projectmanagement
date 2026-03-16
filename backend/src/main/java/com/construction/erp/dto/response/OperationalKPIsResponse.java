package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Operational KPIs for OPERATIONS_ADMIN
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OperationalKPIsResponse {
    // Project metrics
    private Integer totalActiveProjects;
    private Double averageProjectProgress; // % completion
    private Integer projectsOnSchedule;
    private Integer projectsDelayed;
    
    // Workforce metrics
    private Double workforceUtilization; // % workers deployed
    private Double averageAttendanceRate;
    private Integer workersRequiringAction; // Expiring permits, etc.
    
    // Resource metrics
    private Integer equipmentInUse;
    private Integer equipmentAvailable;
    private Double equipmentUtilization;
    
    // Financial metrics
    private java.math.BigDecimal totalBudgetAllocated;
    private java.math.BigDecimal totalBudgetSpent;
    private Double budgetUtilizationRate;
    
    // Task metrics
    private Integer totalActiveTasks;
    private Integer tasksCompleted;
    private Integer tasksOverdue;
    private Double taskCompletionRate;
}
