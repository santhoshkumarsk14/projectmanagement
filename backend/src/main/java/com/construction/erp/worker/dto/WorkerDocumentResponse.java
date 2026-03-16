package com.construction.erp.worker.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.worker.enums.WorkerDocumentStatus;
import com.construction.erp.worker.enums.WorkerDocumentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkerDocumentResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;
    private String workerName;
    private WorkerDocumentType docType;
    private String docNo;
    private LocalDate issueDate;
    private LocalDate expiryDate;
    private String filePath;
    private WorkerDocumentStatus status;
}
