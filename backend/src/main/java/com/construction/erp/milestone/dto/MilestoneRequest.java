package com.construction.erp.milestone.dto;

import jakarta.validation.constraints.*;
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
public class MilestoneRequest {
    
    @NotBlank(message = "Milestone name is required")
    @Size(min = 3, max = 200, message = "Milestone name must be between 3 and 200 characters")
    private String name;
    
    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;
    
    @NotNull(message = "Planned start date is required")
    private LocalDate plannedStartDate;
    
    @NotNull(message = "Planned end date is required")
    private LocalDate plannedEndDate;
    
    @DecimalMin(value = "0.0", inclusive = false, message = "Budget allocation must be positive")
    private BigDecimal budgetAllocation;
    
    private UUID assignedSupervisorId;
    
    private String notes;
}
