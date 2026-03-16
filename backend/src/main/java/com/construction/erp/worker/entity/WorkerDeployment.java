package com.construction.erp.worker.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import com.construction.erp.worker.enums.DeploymentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "worker_deployments", indexes = {
        @Index(name = "idx_tenant_worker_deployment", columnList = "tenant_id,id"),
        @Index(name = "idx_deployment_worker", columnList = "worker_id"),
        @Index(name = "idx_deployment_project", columnList = "project_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkerDeployment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private Worker worker;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "role_on_project", length = 100)
    private String roleOnProject;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "billing_rate_override", precision = 10, scale = 2)
    private BigDecimal billingRateOverride;

    @Column(name = "cost_rate_override", precision = 10, scale = 2)
    private BigDecimal costRateOverride;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private DeploymentStatus status;
}
