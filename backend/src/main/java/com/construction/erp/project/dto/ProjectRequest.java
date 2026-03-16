package com.construction.erp.project.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.project.enums.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Request DTO for Project creation/update
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectRequest {

    @NotNull(message = "Contract ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID contractId;

    @NotBlank(message = "Project name is required")
    private String name;

    private String description;

    private String projectCode;

    private String location;

    private Double latitude;

    private Double longitude;

    @NotNull(message = "Status is required")
    private ProjectStatus status;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate plannedEndDate;

    private Integer headcountRequired;

    private BigDecimal totalBudget;

    private BigDecimal actualCost;

    private BigDecimal progressPercentage;

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID supervisorId;

    private String notes;
}
