package com.construction.erp.budget.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class BudgetResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String category;
    private BigDecimal plannedAmount;
    private BigDecimal actualAmount;
    private BigDecimal variance;
    private BigDecimal variancePercentage;
    private String notes;
    private LocalDate budgetDate;
    private com.construction.erp.budget.enums.BudgetStatus status;

    public BudgetResponse() {
    }

    private BudgetResponse(Builder builder) {
        this.id = builder.id;
        this.projectId = builder.projectId;
        this.category = builder.category;
        this.plannedAmount = builder.plannedAmount;
        this.actualAmount = builder.actualAmount;
        this.variance = builder.variance;
        this.variancePercentage = builder.variancePercentage;
        this.notes = builder.notes;
        this.budgetDate = builder.budgetDate;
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

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public BigDecimal getPlannedAmount() {
        return plannedAmount;
    }

    public void setPlannedAmount(BigDecimal plannedAmount) {
        this.plannedAmount = plannedAmount;
    }

    public BigDecimal getActualAmount() {
        return actualAmount;
    }

    public void setActualAmount(BigDecimal actualAmount) {
        this.actualAmount = actualAmount;
    }

    public BigDecimal getVariance() {
        return variance;
    }

    public void setVariance(BigDecimal variance) {
        this.variance = variance;
    }

    public BigDecimal getVariancePercentage() {
        return variancePercentage;
    }

    public void setVariancePercentage(BigDecimal variancePercentage) {
        this.variancePercentage = variancePercentage;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDate getBudgetDate() {
        return budgetDate;
    }

    public void setBudgetDate(LocalDate budgetDate) {
        this.budgetDate = budgetDate;
    }

    public com.construction.erp.budget.enums.BudgetStatus getStatus() {
        return status;
    }

    public void setStatus(com.construction.erp.budget.enums.BudgetStatus status) {
        this.status = status;
    }

    public java.math.BigDecimal getTotalAmount() {
        return plannedAmount;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID id;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String category;
        private BigDecimal plannedAmount;
        private BigDecimal actualAmount;
        private BigDecimal variance;
        private BigDecimal variancePercentage;
        private String notes;
        private LocalDate budgetDate;

        public Builder id(UUID id) {
            this.id = id;
            return this;
        }

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder category(String category) {
            this.category = category;
            return this;
        }

        public Builder plannedAmount(BigDecimal plannedAmount) {
            this.plannedAmount = plannedAmount;
            return this;
        }

        public Builder actualAmount(BigDecimal actualAmount) {
            this.actualAmount = actualAmount;
            return this;
        }

        public Builder variance(BigDecimal variance) {
            this.variance = variance;
            return this;
        }

        public Builder variancePercentage(BigDecimal variancePercentage) {
            this.variancePercentage = variancePercentage;
            return this;
        }

        public Builder notes(String notes) {
            this.notes = notes;
            return this;
        }

        public Builder budgetDate(LocalDate budgetDate) {
            this.budgetDate = budgetDate;
            return this;
        }

        public BudgetResponse build() {
            return new BudgetResponse(this);
        }
    }
}
