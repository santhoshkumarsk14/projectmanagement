package com.construction.erp.worker.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.worker.enums.DeploymentStatus;
import jakarta.validation.constraints.NotNull;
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
public class WorkerDeploymentRequest {
    @NotNull(message = "Worker ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    private String roleOnProject;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate endDate;
    private BigDecimal billingRateOverride;
    private BigDecimal costRateOverride;

    @NotNull(message = "Status is required")
    private DeploymentStatus status;
}
