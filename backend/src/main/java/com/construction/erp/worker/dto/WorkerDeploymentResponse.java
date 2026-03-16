package com.construction.erp.worker.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.worker.enums.DeploymentStatus;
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
public class WorkerDeploymentResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;
    private String workerName;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String projectName;
    private String roleOnProject;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal billingRateOverride;
    private BigDecimal costRateOverride;
    private DeploymentStatus status;
}
