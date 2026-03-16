package com.construction.erp.worker.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

/**
 * WorkerPayrollDetails Entity
 * Captures payroll-specific information including Malaysian statutory
 * requirements (EPF, SOCSO, EIS).
 */
@Entity
@Table(name = "worker_payroll_details", uniqueConstraints = {
        @UniqueConstraint(columnNames = "worker_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkerPayrollDetails extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private Worker worker;

    @Column(name = "epf_no", length = 50)
    private String epfNo;

    @Column(name = "socso_no", length = 50)
    private String socsoNo;

    @Column(name = "eis_no", length = 50)
    private String eisNo;

    @Column(name = "tax_file_no", length = 50)
    private String taxFileNo;

    @Column(name = "bank_name", length = 100)
    private String bankName; // Redundant if in Worker, but payroll-specific bank often differs

    @Column(name = "bank_account_no", length = 100)
    private String bankAccountNo;

    @Column(name = "payment_method", length = 50) // BANK_TRANSFER, CASH, CHEQUE
    private String paymentMethod;
}
