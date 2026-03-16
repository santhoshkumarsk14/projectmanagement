package com.construction.erp.inventory.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "inventory_claims", indexes = {
        @Index(name = "idx_claim_project", columnList = "project_id"),
        @Index(name = "idx_claim_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryClaim extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private Employee requester;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String items; // JSON string of items: [{itemId, qty, name}, ...]

    @Column(nullable = false)
    private LocalDate requestDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClaimStatus status;

    @Column(length = 500)
    private String notes;

    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedBy;

    @Column
    private LocalDate approvedDate;

    public enum ClaimStatus {
        PENDING,
        APPROVED,
        REJECTED,
        FULFILLED
    }
}
