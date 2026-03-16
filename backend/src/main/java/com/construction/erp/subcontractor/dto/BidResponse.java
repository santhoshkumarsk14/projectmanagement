package com.construction.erp.subcontractor.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.subcontractor.enums.BidStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Bid Response
 */
public class BidResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID subcontractorId;
    private String subcontractorName;
    private String subcontractorTrade;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String projectName;
    private String title;
    private String description;
    private BigDecimal amount;
    private LocalDate submissionDate;
    private LocalDate validUntil;
    private BidStatus status;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public BidResponse() {
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getSubcontractorId() {
        return subcontractorId;
    }

    public void setSubcontractorId(UUID subcontractorId) {
        this.subcontractorId = subcontractorId;
    }

    public String getSubcontractorName() {
        return subcontractorName;
    }

    public void setSubcontractorName(String subcontractorName) {
        this.subcontractorName = subcontractorName;
    }

    public String getSubcontractorTrade() {
        return subcontractorTrade;
    }

    public void setSubcontractorTrade(String subcontractorTrade) {
        this.subcontractorTrade = subcontractorTrade;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID id;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID subcontractorId;
        private String subcontractorName;
        private String subcontractorTrade;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String projectName;
        private String title;
        private String description;
        private BigDecimal amount;
        private LocalDate submissionDate;
        private LocalDate validUntil;
        private BidStatus status;
        private String remarks;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Builder id(UUID id) {
            this.id = id;
            return this;
        }

        public Builder subcontractorId(UUID subcontractorId) {
            this.subcontractorId = subcontractorId;
            return this;
        }

        public Builder subcontractorName(String subcontractorName) {
            this.subcontractorName = subcontractorName;
            return this;
        }

        public Builder subcontractorTrade(String subcontractorTrade) {
            this.subcontractorTrade = subcontractorTrade;
            return this;
        }

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder projectName(String projectName) {
            this.projectName = projectName;
            return this;
        }

        public Builder title(String title) {
            this.title = title;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder amount(BigDecimal amount) {
            this.amount = amount;
            return this;
        }

        public Builder submissionDate(LocalDate submissionDate) {
            this.submissionDate = submissionDate;
            return this;
        }

        public Builder validUntil(LocalDate validUntil) {
            this.validUntil = validUntil;
            return this;
        }

        public Builder status(BidStatus status) {
            this.status = status;
            return this;
        }

        public Builder remarks(String remarks) {
            this.remarks = remarks;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Builder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public BidResponse build() {
            BidResponse response = new BidResponse();
            response.id = this.id;
            response.subcontractorId = this.subcontractorId;
            response.subcontractorName = this.subcontractorName;
            response.subcontractorTrade = this.subcontractorTrade;
            response.projectId = this.projectId;
            response.projectName = this.projectName;
            response.title = this.title;
            response.description = this.description;
            response.amount = this.amount;
            response.submissionDate = this.submissionDate;
            response.validUntil = this.validUntil;
            response.status = this.status;
            response.remarks = this.remarks;
            response.createdAt = this.createdAt;
            response.updatedAt = this.updatedAt;
            return response;
        }
    }
}
