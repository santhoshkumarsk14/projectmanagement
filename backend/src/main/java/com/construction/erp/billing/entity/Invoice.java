package com.construction.erp.billing.entity;

import com.construction.erp.billing.enums.InvoiceStatus;
import com.construction.erp.client.entity.Client;
import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "invoices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice extends BaseEntity {

    @Column(name = "invoice_no", nullable = false, unique = true)
    private String invoiceNo;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "billing_id", columnDefinition = "CHAR(36)")
    private Billing billing;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false, columnDefinition = "CHAR(36)")
    private Client client;

    @Column(name = "invoice_date", nullable = false)
    private LocalDate invoiceDate;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "total_amount", precision = 15, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "amount_paid", precision = 15, scale = 2)
    private BigDecimal amountPaid;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private InvoiceStatus status;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "approved_by_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedById;

    @Column(name = "approval_notes", columnDefinition = "TEXT")
    private String approvalNotes;

    @Column(name = "rejected_by_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID rejectedById;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @OneToMany(mappedBy = "invoice", fetch = FetchType.LAZY)
    private java.util.List<CreditNote> creditNotes;

    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private java.util.List<InvoicePayment> payments;

    public BigDecimal getAmountPaid() {
        return payments != null
                ? payments.stream().map(InvoicePayment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add)
                : BigDecimal.ZERO;
    }

    public BigDecimal getAmountDue() {
        BigDecimal paid = getAmountPaid();
        BigDecimal credited = creditNotes != null
                ? creditNotes.stream().map(CreditNote::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add)
                : BigDecimal.ZERO;

        return totalAmount != null ? totalAmount.subtract(paid).subtract(credited) : BigDecimal.ZERO;
    }

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (this.invoiceNo == null) {
            this.invoiceNo = "INV-" + System.currentTimeMillis();
        }
        if (this.status == null) {
            this.status = InvoiceStatus.DRAFT;
        }
    }
}
