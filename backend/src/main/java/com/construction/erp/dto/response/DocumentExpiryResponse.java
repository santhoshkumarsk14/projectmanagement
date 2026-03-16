package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Expiring document tracking
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentExpiryResponse {
    private UUID workerId;
    private String workerName;
    private String documentType; // LICENSE, CERTIFICATION, MEDICAL_CLEARANCE, ID_CARD
    private String documentNumber;
    private LocalDate expiryDate;
    private Integer daysUntilExpiry;
    private String status; // ACTIVE, EXPIRING_SOON, EXPIRED
    private String contactEmail;
    private String contactPhone;
}
