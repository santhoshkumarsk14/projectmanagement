package com.construction.erp.dailylog.dto;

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
public class DailyLogResponse {
    private UUID id;
    private UUID projectId;
    private String projectName;
    private LocalDate logDate;
    private UUID supervisorId;
    private String supervisorName;
    private String workCompleted;
    private String materialsUsed;
    private String equipmentUsed;
    private Integer workersPresent;
    private String safetyIncidents;
    private String weatherConditions;
    private String issues;
    private String notes;
}
