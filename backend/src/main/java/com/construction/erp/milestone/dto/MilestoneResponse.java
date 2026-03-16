package com.construction.erp.milestone.dto;

import com.construction.erp.milestone.enums.MilestoneStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MilestoneResponse {
    private UUID id;
    private UUID projectId;
    private String projectName;
    private String name;
    private String description;
    private MilestoneStatus status;
    private LocalDate plannedStartDate;
    private LocalDate plannedEndDate;
    private LocalDate actualStartDate;
    private LocalDate actualEndDate;
    private BigDecimal budgetAllocation;
    private BigDecimal actualCost;
    private Integer completionPercentage;
    private UUID assignedSupervisorId;
    private String assignedSupervisorName;
    private String notes;
}
