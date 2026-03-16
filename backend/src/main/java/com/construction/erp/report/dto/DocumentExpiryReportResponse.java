package com.construction.erp.report.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentExpiryReportResponse {
    private String workerName;
    private String docType;
    private String docNo;
    private LocalDate expiryDate;
    private Long daysRemaining;
    private String status;
}
