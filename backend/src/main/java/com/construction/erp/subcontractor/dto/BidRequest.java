package com.construction.erp.subcontractor.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.subcontractor.enums.BidStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * DTO for creating/updating Bid
 */
public class BidRequest {

    @NotNull(message = "Subcontractor ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID subcontractorId;

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @NotBlank(message = "Bid title is required")
    private String title;

    private String description;

    @NotNull(message = "Bid amount is required")
    private BigDecimal amount;

    private LocalDate submissionDate;

    private LocalDate validUntil;

    @NotNull(message = "Bid status is required")
    private BidStatus status;

    private String remarks;

    public BidRequest() {
    }

    // Getters and Setters
    public UUID getSubcontractorId() {
        return subcontractorId;
    }

    public void setSubcontractorId(UUID subcontractorId) {
        this.subcontractorId = subcontractorId;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDate getSubmissionDate() {
        return submissionDate;
    }

    public void setSubmissionDate(LocalDate submissionDate) {
        this.submissionDate = submissionDate;
    }

    public LocalDate getValidUntil() {
        return validUntil;
    }

    public void setValidUntil(LocalDate validUntil) {
        this.validUntil = validUntil;
    }

    public BidStatus getStatus() {
        return status;
    }

    public void setStatus(BidStatus status) {
        this.status = status;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
