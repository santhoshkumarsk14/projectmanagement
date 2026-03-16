package com.construction.erp.employee.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

/**
 * Leave Type Entity
 * Defines available leave categories (e.g., Annual, Sick, Unpaid)
 */
@Entity
@Table(name = "leave_types", indexes = {
        @Index(name = "idx_leave_type_tenant", columnList = "tenant_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveType extends BaseEntity {

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "max_days_per_year")
    private Integer maxDaysPerYear;

    @Builder.Default
    @Column(name = "requires_approval")
    private Boolean requiresApproval = true;

    @Builder.Default
    @Column(name = "is_paid")
    private Boolean isPaid = true;

    @Column(length = 255)
    private String description;
}
