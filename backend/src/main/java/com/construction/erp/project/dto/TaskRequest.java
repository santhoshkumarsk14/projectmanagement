package com.construction.erp.project.dto;

import com.construction.erp.project.entity.Task.TaskStatus;
import com.construction.erp.project.entity.Task.TaskPriority;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskRequest {
    private String taskName;
    private String taskDescription;
    private UUID projectId;
    private UUID assignedToUserId;
    private TaskStatus status;
    private TaskPriority priority;
    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer progressPercentage;
    private Double estimatedHours;
    private String notes;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class TaskResponse {
    private UUID id;
    private String taskName;
    private String taskDescription;
    private UUID projectId;
    private String projectName;
    private UUID assignedToUserId;
    private String assignedToName;
    private UUID createdByUserId;
    private String createdByName;
    private TaskStatus status;
    private TaskPriority priority;
    private LocalDate startDate;
    private LocalDate dueDate;
    private LocalDateTime completionDate;
    private Integer progressPercentage;
    private Double estimatedHours;
    private Double actualHours;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class TaskProgressUpdate {
    private Integer progressPercentage;
    private TaskStatus status;
    private Double actualHours;
    private String notes;
}
