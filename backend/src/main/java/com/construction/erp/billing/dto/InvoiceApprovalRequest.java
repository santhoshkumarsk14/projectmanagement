package com.construction.erp.billing.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class InvoiceApprovalRequest {
    
    @Size(max = 1000, message = "Approval notes must not exceed 1000 characters")
    private String approvalNotes;
}
