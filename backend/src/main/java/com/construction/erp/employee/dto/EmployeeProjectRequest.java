package com.construction.erp.employee.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.employee.entity.EmployeeProject;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeProjectRequest {

    @NotNull(message = "Employee ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID employeeId;

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @Size(max = 100, message = "Role must not exceed 100 characters")
    private String roleInProject;

    @DecimalMin(value = "0", message = "Allocation percentage must be at least 0")
    @DecimalMax(value = "100", message = "Allocation percentage must not exceed 100")
    private BigDecimal allocationPercentage;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate endDate;

    private EmployeeProject.AssignmentStatus status;

    @Size(max = 1000, message = "Notes must not exceed 1000 characters")
    private String notes;
}
