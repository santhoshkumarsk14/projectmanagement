package com.construction.erp.organization.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

/**
 * Company Entity — represents a subsidiary/division under an Organization.
 * An Organization (tenant) can have multiple companies.
 * Projects and Employees are assigned to a specific company.
 */
@Entity
@Table(name = "companies", indexes = {
        @Index(name = "idx_company_tenant", columnList = "tenant_id"),
        @Index(name = "idx_company_org", columnList = "organization_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 100)
    private String registrationNumber;

    @Column(length = 500)
    private String address;

    @Column(length = 20)
    private String phone;

    @Column(length = 100)
    private String email;

    @Column(length = 200)
    private String industry; // e.g., "Residential Construction", "Civil Engineering"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false, columnDefinition = "CHAR(36)")
    private Organization organization;

    @Builder.Default
    @Column(nullable = false)
    private Boolean isActive = true;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (isActive == null) {
            isActive = true;
        }
    }
}
