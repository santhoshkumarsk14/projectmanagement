package com.construction.erp.milestone.dto;

import com.construction.erp.milestone.enums.MilestoneStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
public class MilestoneUpdateRequest {
    
    private String name;
    private String description;
    private MilestoneStatus status;
    private LocalDate plannedStartDate;
    private LocalDate plannedEndDate;
    private LocalDate actualStartDate;
    private LocalDate actualEndDate;
    
    @DecimalMin(value = "0.0", message = "Budget allocation must be non-negative")
    private BigDecimal budgetAllocation;
    
    @DecimalMin(value = "0.0", message = "Actual cost must be non-negative")
    private BigDecimal actualCost;
    
    @Min(value = 0, message = "Completion percentage must be between 0 and 100")
    @Max(value = 100, message = "Completion percentage must be between 0 and 100")
    private Integer completionPercentage;
    
    private UUID assignedSupervisorId;
    private String notes;
}
