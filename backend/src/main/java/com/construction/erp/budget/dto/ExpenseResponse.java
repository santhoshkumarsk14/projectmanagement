package com.construction.erp.budget.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class ExpenseResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String projectName;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID budgetId;
    private String budgetCategory;
    private String description;
    private String category;
    private BigDecimal amount;
    private LocalDate expenseDate;
    private String vendor;
    private String invoiceNumber;
    private String receiptUrl;
    private Boolean approved;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedBy;
    private String approvedByName;
    private LocalDate approvedDate;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ExpenseResponse() {
    }

    private ExpenseResponse(Builder builder) {
        this.id = builder.id;
        this.projectId = builder.projectId;
        this.projectName = builder.projectName;
        this.budgetId = builder.budgetId;
        this.budgetCategory = builder.budgetCategory;
        this.description = builder.description;
        this.category = builder.category;
        this.amount = builder.amount;
        this.expenseDate = builder.expenseDate;
        this.vendor = builder.vendor;
        this.invoiceNumber = builder.invoiceNumber;
        this.receiptUrl = builder.receiptUrl;
        this.approved = builder.approved;
        this.approvedBy = builder.approvedBy;
        this.approvedByName = builder.approvedByName;
        this.approvedDate = builder.approvedDate;
        this.notes = builder.notes;
        this.createdAt = builder.createdAt;
        this.updatedAt = builder.updatedAt;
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

    public UUID getBudgetId() {
        return budgetId;
    }

    public void setBudgetId(UUID budgetId) {
        this.budgetId = budgetId;
    }

    public String getBudgetCategory() {
        return budgetCategory;
    }

    public void setBudgetCategory(String budgetCategory) {
        this.budgetCategory = budgetCategory;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public void setExpenseDate(LocalDate expenseDate) {
        this.expenseDate = expenseDate;
    }

    public String getVendor() {
        return vendor;
    }

    public void setVendor(String vendor) {
        this.vendor = vendor;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public String getReceiptUrl() {
        return receiptUrl;
    }

    public void setReceiptUrl(String receiptUrl) {
        this.receiptUrl = receiptUrl;
    }

    public Boolean getApproved() {
        return approved;
    }

    public void setApproved(Boolean approved) {
        this.approved = approved;
    }

    public UUID getApprovedBy() {
        return approvedBy;
    }

    public void setApprovedBy(UUID approvedBy) {
        this.approvedBy = approvedBy;
    }

    public String getApprovedByName() {
        return approvedByName;
    }

    public void setApprovedByName(String approvedByName) {
        this.approvedByName = approvedByName;
    }

    public LocalDate getApprovedDate() {
        return approvedDate;
    }

    public void setApprovedDate(LocalDate approvedDate) {
        this.approvedDate = approvedDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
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
        private UUID projectId;
        private String projectName;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID budgetId;
        private String budgetCategory;
        private String description;
        private String category;
        private BigDecimal amount;
        private LocalDate expenseDate;
        private String vendor;
        private String invoiceNumber;
        private String receiptUrl;
        private Boolean approved;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID approvedBy;
        private String approvedByName;
        private LocalDate approvedDate;
        private String notes;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Builder id(UUID id) {
            this.id = id;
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

        public Builder budgetId(UUID budgetId) {
            this.budgetId = budgetId;
            return this;
        }

        public Builder budgetCategory(String budgetCategory) {
            this.budgetCategory = budgetCategory;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder category(String category) {
            this.category = category;
            return this;
        }

        public Builder amount(BigDecimal amount) {
            this.amount = amount;
            return this;
        }

        public Builder expenseDate(LocalDate expenseDate) {
            this.expenseDate = expenseDate;
            return this;
        }

        public Builder vendor(String vendor) {
            this.vendor = vendor;
            return this;
        }

        public Builder invoiceNumber(String invoiceNumber) {
            this.invoiceNumber = invoiceNumber;
            return this;
        }

        public Builder receiptUrl(String receiptUrl) {
            this.receiptUrl = receiptUrl;
            return this;
        }

        public Builder approved(Boolean approved) {
            this.approved = approved;
            return this;
        }

        public Builder approvedBy(UUID approvedBy) {
            this.approvedBy = approvedBy;
            return this;
        }

        public Builder approvedByName(String approvedByName) {
            this.approvedByName = approvedByName;
            return this;
        }

        public Builder approvedDate(LocalDate approvedDate) {
            this.approvedDate = approvedDate;
            return this;
        }

        public Builder notes(String notes) {
            this.notes = notes;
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

        public ExpenseResponse build() {
            return new ExpenseResponse(this);
        }
    }
}
