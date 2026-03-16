package com.construction.erp.worker.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.worker.enums.WorkerDocumentStatus;
import com.construction.erp.worker.enums.WorkerDocumentType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "worker_documents", indexes = {
        @Index(name = "idx_tenant_worker_doc", columnList = "tenant_id,id"),
        @Index(name = "idx_worker_doc_expiry", columnList = "expiry_date")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkerDocument extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private Worker worker;

    @Enumerated(EnumType.STRING)
    @Column(name = "doc_type", nullable = false, length = 50)
    private WorkerDocumentType docType;

    @Column(name = "doc_no", length = 100)
    private String docNo;

    @Column(name = "issue_date")
    private LocalDate issueDate;

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @Column(name = "file_path", length = 512)
    private String filePath;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private WorkerDocumentStatus status;
}
