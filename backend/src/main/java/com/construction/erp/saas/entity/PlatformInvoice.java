package com.construction.erp.saas.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.organization.entity.Organization;
import com.construction.erp.saas.enums.BillingPeriod;
import com.construction.erp.saas.enums.PlatformInvoiceStatus;
import com.construction.erp.saas.enums.PlatformInvoiceType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Platform-level subscription invoice.
 * Generated for new subscriptions, renewals, plan changes, and cancellations.
 */
@Entity
@Table(name = "platform_invoices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlatformInvoice extends BaseEntity {

    @Column(name = "invoice_number", nullable = false, unique = true, length = 50)
    private String invoiceNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false, insertable = false, updatable = false)
    private Organization organization;

    @Column(name = "organization_id", nullable = false, columnDefinition = "CHAR(36)")
    private java.util.UUID organizationId;

    @Enumerated(EnumType.STRING)
    @Column(name = "invoice_type", nullable = false)
    private PlatformInvoiceType invoiceType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private PlatformInvoiceStatus status = PlatformInvoiceStatus.DRAFT;

    @Column(name = "plan_name", nullable = false, length = 50)
    private String planName;

    @Column(name = "previous_plan", length = 50)
    private String previousPlan;

    @Enumerated(EnumType.STRING)
    @Column(name = "billing_period", nullable = false)
    @Builder.Default
    private BillingPeriod billingPeriod = BillingPeriod.MONTHLY;

    @Column(name = "period_start", nullable = false)
    private LocalDate periodStart;

    @Column(name = "period_end", nullable = false)
    private LocalDate periodEnd;

    @Column(name = "subtotal", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(name = "tax_rate", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal taxRate = new BigDecimal("8.00"); // Malaysia SST 8%

    @Column(name = "tax_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal taxAmount = BigDecimal.ZERO;

    @Column(name = "discount_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(name = "total_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Column(name = "payment_method", length = 50)
    private String paymentMethod;

    @Column(name = "payment_ref", length = 100)
    private String paymentRef;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    // Denormalized org info (snapshot at invoice time)
    @Column(name = "org_name", nullable = false, length = 200)
    private String orgName;

    @Column(name = "org_email", length = 100)
    private String orgEmail;

    @Column(name = "org_address", length = 500)
    private String orgAddress;

    @Column(name = "org_country", length = 20)
    @Builder.Default
    private String orgCountry = "MALAYSIA";

    @Column(name = "org_ssm_number", length = 100)
    private String orgSsmNumber;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "admin_notes", columnDefinition = "TEXT")
    private String adminNotes;

    @Column(name = "issued_by", length = 100)
    private String issuedBy;

    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<PlatformInvoiceItem> items = new ArrayList<>();

    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<PlatformPayment> payments = new ArrayList<>();

    /**
     * Add a line item
     */
    public void addItem(PlatformInvoiceItem item) {
        items.add(item);
        item.setInvoice(this);
        item.setTenantId(this.getTenantId());
    }

    /**
     * Calculate totals from items
     */
    public void recalculate() {
        this.subtotal = items.stream()
                .map(PlatformInvoiceItem::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        this.taxAmount = this.subtotal.multiply(this.taxRate)
                .divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);

        this.totalAmount = this.subtotal
                .add(this.taxAmount)
                .subtract(this.discountAmount != null ? this.discountAmount : BigDecimal.ZERO);
    }
}
