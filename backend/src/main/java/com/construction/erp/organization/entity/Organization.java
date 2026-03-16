package com.construction.erp.organization.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.organization.enums.Country;
import com.construction.erp.organization.enums.TenantStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Organization Entity for Multi-Tenancy
 * Each organization is a separate tenant with isolated data
 */
@Entity
@Table(name = "organizations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Organization extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 500)
    private String address;

    @Column(length = 20)
    private String phone;

    @Column(length = 100)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Country country;

    // Tax Configuration
    @Column
    private Double taxRate; // GST/SST rate

    @Column(length = 100)
    private String taxRegistrationNumber;

    @Column(length = 100)
    private String businessRegistrationNumber;

    @Builder.Default
    @Column(nullable = false)
    private Boolean isActive = true;

    @Builder.Default
    @Column(precision = 15, scale = 2, nullable = false)
    private BigDecimal initialCapital = new BigDecimal("1000000.00");

    // Settings
    @Builder.Default
    @Column(length = 10)
    private String currency = "SGD"; // Default to SGD

    @Builder.Default
    @Column(length = 50)
    private String timezone = "Asia/Singapore";

    // SaaS Subscription Management
    @Column(length = 50)
    private String subscriptionPlan; // FREE, BASIC, PREMIUM, ENTERPRISE

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private TenantStatus status;

    @Column
    private java.time.LocalDateTime trialEndsAt;

    @Column
    private java.time.LocalDateTime gracePeriodEndsAt;

    @Column(length = 20)
    private String subscriptionStatus; // ACTIVE, EXPIRED, CANCELLED, TRIAL

    @Column
    private java.time.LocalDateTime subscriptionStartDate;

    @Column
    private java.time.LocalDateTime subscriptionEndDate;

    @Column
    private java.time.LocalDateTime onboardingDate;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (isActive == null) {
            isActive = true;
        }
        if (currency == null) {
            currency = "SGD";
        }
        if (timezone == null) {
            timezone = "Asia/Singapore";
        }
        // Set default tax rate based on country
        if (taxRate == null && country != null) {
            taxRate = country == Country.SINGAPORE ? 9.0 : 8.0; // GST 9%, SST 8%
        }
    }

}
