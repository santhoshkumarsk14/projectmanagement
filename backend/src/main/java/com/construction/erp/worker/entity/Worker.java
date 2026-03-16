package com.construction.erp.worker.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.worker.enums.EmploymentType;
import com.construction.erp.worker.enums.SkillLevel;
import com.construction.erp.worker.enums.WorkerStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "workers", indexes = {
        @Index(name = "idx_tenant_worker", columnList = "tenant_id,id"),
        @Index(name = "idx_worker_ic_passport", columnList = "ic_passport_no")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Worker extends BaseEntity {

    @Column(name = "full_name", nullable = false, length = 255)
    private String fullName;

    @Column(name = "ic_passport_no", nullable = false, length = 100)
    private String icPassportNo;

    @Column(length = 100)
    private String nationality;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(length = 20)
    private String gender;

    @Column(length = 50)
    private String phone;

    @Column(length = 255)
    private String email;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "emergency_contact_name", length = 255)
    private String emergencyContactName;

    @Column(name = "emergency_contact_phone", length = 50)
    private String emergencyContactPhone;

    @Column(name = "bank_name", length = 100)
    private String bankName;

    @Column(name = "bank_account_no", length = 100)
    private String bankAccountNo;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_type", length = 50)
    private EmploymentType employmentType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", columnDefinition = "CHAR(36)")
    private WorkerCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "skill_level", length = 50)
    private SkillLevel skillLevel;

    @Column(name = "basic_pay_rate", precision = 10, scale = 2)
    private BigDecimal basicPayRate;

    @Column(name = "join_date")
    private LocalDate joinDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private WorkerStatus status;

    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.CHAR)
    @jakarta.persistence.Column(name = "current_project_id", columnDefinition = "CHAR(36)")
    private java.util.UUID currentProjectId;

    @jakarta.persistence.Column(name = "work_permit_no", length = 100)
    private String workPermitNo;

    @jakarta.persistence.Column(name = "work_permit_expiry")
    private LocalDate workPermitExpiry;

    @jakarta.persistence.Column(name = "phone_number", length = 50)
    private String phoneNumber;
}
