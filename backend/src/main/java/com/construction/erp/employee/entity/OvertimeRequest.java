package com.construction.erp.employee.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "overtime_requests", indexes = {
        @Index(name = "idx_ot_employee", columnList = "employee_id"),
        @Index(name = "idx_ot_project", columnList = "project_id"),
        @Index(name = "idx_ot_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OvertimeRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false)
    private LocalDate requestDate;

    @Column(nullable = false)
    private Double hours;

    @Column(length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status;

    @Column(nullable = false)
    private Boolean urgent;

    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedBy;

    @Column
    private LocalDate approvedDate;

    public enum RequestStatus {
        PENDING,
        APPROVED,
        REJECTED
    }
}
