package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Worker performance review across projects
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceReviewResponse {
    private UUID workerId;
    private String workerName;
    private String projectName;
    private Double attendanceScore; // % days present
    private Double punctualityScore; // % on-time arrivals
    private Double productivityScore; // hours worked / expected hours
    private Integer totalDaysWorked;
    private Integer totalLateArrivals;
    private Double averageHoursPerDay;
    private String overallRating; // EXCELLENT, GOOD, AVERAGE, NEEDS_IMPROVEMENT
}
