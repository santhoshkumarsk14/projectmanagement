package com.construction.erp.project.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.project.enums.ProjectStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response DTO for Project details
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID contractId;
    private String contractName;
    private String clientName;
    private String name;
    private String description;
    private String projectCode;
    private String location;
    private ProjectStatus status;
    private LocalDate startDate;
    private LocalDate plannedEndDate;
    private LocalDate actualEndDate;
    private Integer headcountRequired;
    private BigDecimal totalBudget;
    private BigDecimal actualCost;
    private BigDecimal progressPercentage;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID supervisorId;
    private String supervisorName;
    private String notes;
    private Boolean complianceChecked;
    private String complianceNotes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
