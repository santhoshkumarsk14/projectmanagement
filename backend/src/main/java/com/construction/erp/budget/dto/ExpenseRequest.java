package com.construction.erp.budget.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class ExpenseRequest {

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID budgetId;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    @NotNull(message = "Amount is required")
    private BigDecimal amount;

    @NotNull(message = "Expense date is required")
    private LocalDate expenseDate;

    private String vendor;

    private String invoiceNumber;

    private String receiptUrl;

    private Boolean approved;

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedBy;

    private LocalDate approvedDate;

    private String notes;

    public ExpenseRequest() {
    }

    public ExpenseRequest(UUID projectId, UUID budgetId, String description, String category, BigDecimal amount,
            LocalDate expenseDate, String vendor, String invoiceNumber, String receiptUrl,
            Boolean approved, UUID approvedBy, LocalDate approvedDate, String notes) {
        this.projectId = projectId;
        this.budgetId = budgetId;
        this.description = description;
        this.category = category;
        this.amount = amount;
        this.expenseDate = expenseDate;
        this.vendor = vendor;
        this.invoiceNumber = invoiceNumber;
        this.receiptUrl = receiptUrl;
        this.approved = approved;
        this.approvedBy = approvedBy;
        this.approvedDate = approvedDate;
        this.notes = notes;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public UUID getBudgetId() {
        return budgetId;
    }

    public void setBudgetId(UUID budgetId) {
        this.budgetId = budgetId;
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

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID budgetId;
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
        private LocalDate approvedDate;
        private String notes;

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder budgetId(UUID budgetId) {
            this.budgetId = budgetId;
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

        public Builder approvedDate(LocalDate approvedDate) {
            this.approvedDate = approvedDate;
            return this;
        }

        public Builder notes(String notes) {
            this.notes = notes;
            return this;
        }

        public ExpenseRequest build() {
            return new ExpenseRequest(projectId, budgetId, description, category, amount, expenseDate, vendor,
                    invoiceNumber, receiptUrl, approved, approvedBy, approvedDate, notes);
        }
    }
}
