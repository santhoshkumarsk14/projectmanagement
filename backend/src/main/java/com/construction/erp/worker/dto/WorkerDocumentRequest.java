package com.construction.erp.worker.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.worker.enums.WorkerDocumentStatus;
import com.construction.erp.worker.enums.WorkerDocumentType;
import jakarta.validation.constraints.NotNull;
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
public class WorkerDocumentRequest {
    @NotNull(message = "Worker ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;

    @NotNull(message = "Document type is required")
    private WorkerDocumentType docType;

    private String docNo;
    private LocalDate issueDate;
    private LocalDate expiryDate;
    private String filePath;

    @NotNull(message = "Status is required")
    private WorkerDocumentStatus status;
}
