package com.construction.erp.dailylog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailyLogRequest {
    
    @NotNull(message = "Project ID is required")
    private UUID projectId;
    
    @NotNull(message = "Log date is required")
    private LocalDate logDate;
    
    @NotBlank(message = "Work completed description is required")
    private String workCompleted;
    
    private String materialsUsed;
    private String equipmentUsed;
    
    @Positive(message = "Workers present must be positive")
    private Integer workersPresent;
    
    private String safetyIncidents;
    private String weatherConditions;
    private String issues;
    private String notes;
}
