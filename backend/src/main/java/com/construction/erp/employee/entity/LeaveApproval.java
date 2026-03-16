package com.construction.erp.employee.entity;

import com.construction.erp.auth.entity.User;
import com.construction.erp.worker.enums.LeaveStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Leave Approval Entity
 * Tracks the approval steps for a leave request
 */
@Entity
@Table(name = "leave_approvals", indexes = {
        @Index(name = "idx_leave_approval_request", columnList = "leave_request_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveApproval {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private java.util.UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_request_id", nullable = false)
    private LeaveRequest leaveRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approver_id", nullable = false)
    private User approver;

    @Builder.Default
    @Column(name = "level")
    private Integer level = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LeaveStatus status;

    @Column(length = 500)
    private String comments;

    @Column(name = "action_date")
    private LocalDateTime actionDate;

    @PrePersist
    protected void onCreate() {
        if (actionDate == null) {
            actionDate = LocalDateTime.now();
        }
    }
}
