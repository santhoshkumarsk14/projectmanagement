package com.construction.erp.budget.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entity to track requests for budget modifications (increases/decreases).
 * 
 * Two-step approval workflow:
 * 1. Manager creates request → status = PENDING_OWNER_APPROVAL
 * 2. Owner approves → status = PENDING_DISBURSEMENT (sent to Accountant)
 * Owner rejects → status = OWNER_REJECTED (terminal)
 * 3. Accountant processes → status = DISBURSED (terminal)
 * Accountant rejects → status = ACCOUNTANT_REJECTED (terminal)
 * 
 * If the amount does NOT exceed the allocated project budget,
 * it skips owner approval and goes directly to accountant.
 */
@Entity
@Table(name = "budget_modification_requests", indexes = {
        @Index(name = "idx_project_budget_req", columnList = "project_id"),
        @Index(name = "idx_status_budget_req", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BudgetModificationRequest extends BaseEntity {

    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID requesterId; // User ID of the Project Manager

    @Column(length = 200)
    private String requesterName;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 50)
    private String category; // e.g., MATERIAL, LABOR

    @Column(nullable = false, length = 1000)
    private String reason;

    @Column(length = 20)
    private String urgency; // NORMAL, HIGH, CRITICAL

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RequestStatus status;

    // ── Owner Approval ──
    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approverId; // User ID of the Owner who approved/rejected

    @Column(length = 1000)
    private String approverNotes;

    @Column
    private LocalDateTime ownerApprovedAt;

    @Builder.Default
    @Column(nullable = false)
    private Boolean exceedsAllocatedBudget = false;

    // ── Accountant Processing ──
    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID accountantId; // User ID of the Accountant who processed

    @Column(length = 1000)
    private String accountantNotes;

    @Column
    private LocalDateTime accountantProcessedAt;

    public enum RequestStatus {
        PENDING_OWNER_APPROVAL, // Awaiting owner approval (exceeds budget)
        PENDING_DISBURSEMENT, // Owner approved, awaiting accountant
        OWNER_REJECTED, // Owner rejected (terminal)
        DISBURSED, // Accountant processed (terminal)
        ACCOUNTANT_REJECTED, // Accountant rejected (terminal)
        // Legacy support
        PENDING,
        APPROVED,
        REJECTED
    }

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (status == null) {
            status = exceedsAllocatedBudget != null && exceedsAllocatedBudget
                    ? RequestStatus.PENDING_OWNER_APPROVAL
                    : RequestStatus.PENDING_DISBURSEMENT;
        }
        if (exceedsAllocatedBudget == null) {
            exceedsAllocatedBudget = false;
        }
    }
}
