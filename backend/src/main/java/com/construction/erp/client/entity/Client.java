package com.construction.erp.client.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

/**
 * Client Entity
 * Represents the company or individual that engages the manpower supply
 */
@Entity
@Table(name = "clients", indexes = {
        @Index(name = "idx_tenant_client", columnList = "tenant_id,id"),
        @Index(name = "idx_client_name", columnList = "client_name")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Client extends BaseEntity {

    @Column(name = "client_name", nullable = false, length = 255)
    private String clientName;

    @Column(name = "company_reg_no", length = 100)
    private String companyRegNo;

    @Column(name = "contact_person", length = 255)
    private String contactPerson;

    @Column(name = "contact_phone", length = 50)
    private String contactPhone;

    @Column(name = "contact_email", length = 255)
    private String contactEmail;

    @Column(name = "billing_address", columnDefinition = "TEXT")
    private String billingAddress;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_manager_id")
    private com.construction.erp.employee.entity.Employee accountManager;

    @Column(name = "payment_terms_days")
    private Integer paymentTermsDays;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ClientStatus status;

    public enum ClientStatus {
        ACTIVE,
        INACTIVE,
        PROSPECT
    }

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (status == null) {
            status = ClientStatus.PROSPECT;
        }
    }
}
