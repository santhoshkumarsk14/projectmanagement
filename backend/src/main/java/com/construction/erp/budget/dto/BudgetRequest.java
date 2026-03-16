package com.construction.erp.budget.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import com.construction.erp.budget.enums.BudgetStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class BudgetRequest {

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @NotBlank(message = "Category is required")
    private String category;

    @NotNull(message = "Planned amount is required")
    private BigDecimal plannedAmount;

    private BigDecimal actualAmount;
    private String notes;
    private LocalDate budgetDate;
    private BudgetStatus status;

    public BudgetRequest() {
    }

    public BudgetRequest(UUID projectId, String category, BigDecimal plannedAmount, BigDecimal actualAmount,
            String notes, LocalDate budgetDate) {
        this.projectId = projectId;
        this.category = category;
        this.plannedAmount = plannedAmount;
        this.actualAmount = actualAmount;
        this.notes = notes;
        this.budgetDate = budgetDate;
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

    public BudgetStatus getStatus() {
        return status;
    }

    public void setStatus(BudgetStatus status) {
        this.status = status;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String category;
        private BigDecimal plannedAmount;
        private BigDecimal actualAmount;
        private String notes;
        private LocalDate budgetDate;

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

        public Builder notes(String notes) {
            this.notes = notes;
            return this;
        }

        public Builder budgetDate(LocalDate budgetDate) {
            this.budgetDate = budgetDate;
            return this;
        }

        public BudgetRequest build() {
            return new BudgetRequest(projectId, category, plannedAmount, actualAmount, notes, budgetDate);
        }
    }
}
