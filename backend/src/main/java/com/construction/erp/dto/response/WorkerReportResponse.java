package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Comprehensive workforce analytics
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkerReportResponse {
    private Integer totalWorkers;
    private Integer activeWorkers;
    private Integer inactiveWorkers;
    private Integer newHires; // During period
    private Integer terminated; // During period
    private Double turnoverRate; // (terminated / avg headcount) * 100
    
    // Utilization metrics
    private Double averageUtilizationRate; // % workers deployed to projects
    private Integer deployedWorkers;
    private Integer availableWorkers;
    
    // Attendance metrics
    private Double averageAttendanceRate; // % days present
    private Integer totalAbsences;
    private Double averageHoursPerWorkerPerDay;
    
    // Cost metrics
    private BigDecimal totalPayroll; // During period
    private BigDecimal averageWagePerWorker;
    
    // Skill distribution
    private java.util.Map<String, Integer> workersByRole; // MASON: 50, LABORER: 100, etc.
    private java.util.Map<String, Integer> workersByProject;
}
