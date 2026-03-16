package com.construction.erp.billing.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.billing.enums.InvoiceStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class InvoiceRequest {

    @NotBlank(message = "Invoice number is required")
    private String invoiceNumber;

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @NotNull(message = "Invoice date is required")
    private LocalDate invoiceDate;

    private LocalDate dueDate;

    @NotNull(message = "Subtotal is required")
    private BigDecimal subtotal;

    private BigDecimal taxRate;

    @NotNull(message = "Status is required")
    private InvoiceStatus status;

    @NotBlank(message = "Client name is required")
    private String clientName;

    private String clientAddress;
    private String description;
    private BigDecimal progressPercentage;

    public InvoiceRequest() {
    }

    public InvoiceRequest(String invoiceNumber, UUID projectId, LocalDate invoiceDate, LocalDate dueDate,
            BigDecimal subtotal, BigDecimal taxRate, InvoiceStatus status, String clientName,
            String clientAddress, String description, BigDecimal progressPercentage) {
        this.invoiceNumber = invoiceNumber;
        this.projectId = projectId;
        this.invoiceDate = invoiceDate;
        this.dueDate = dueDate;
        this.subtotal = subtotal;
        this.taxRate = taxRate;
        this.status = status;
        this.clientName = clientName;
        this.clientAddress = clientAddress;
        this.description = description;
        this.progressPercentage = progressPercentage;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public LocalDate getInvoiceDate() {
        return invoiceDate;
    }

    public void setInvoiceDate(LocalDate invoiceDate) {
        this.invoiceDate = invoiceDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public BigDecimal getTaxRate() {
        return taxRate;
    }

    public void setTaxRate(BigDecimal taxRate) {
        this.taxRate = taxRate;
    }

    public InvoiceStatus getStatus() {
        return status;
    }

    public void setStatus(InvoiceStatus status) {
        this.status = status;
    }

    public String getClientName() {
        return clientName;
    }

    public void setClientName(String clientName) {
        this.clientName = clientName;
    }

    public String getClientAddress() {
        return clientAddress;
    }

    public void setClientAddress(String clientAddress) {
        this.clientAddress = clientAddress;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getProgressPercentage() {
        return progressPercentage;
    }

    public void setProgressPercentage(BigDecimal progressPercentage) {
        this.progressPercentage = progressPercentage;
    }

    public static class Builder {
        private String invoiceNumber;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private LocalDate invoiceDate;
        private LocalDate dueDate;
        private BigDecimal subtotal;
        private BigDecimal taxRate;
        private InvoiceStatus status;
        private String clientName;
        private String clientAddress;
        private String description;
        private BigDecimal progressPercentage;

        public Builder invoiceNumber(String invoiceNumber) {
            this.invoiceNumber = invoiceNumber;
            return this;
        }

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder invoiceDate(LocalDate invoiceDate) {
            this.invoiceDate = invoiceDate;
            return this;
        }

        public Builder dueDate(LocalDate dueDate) {
            this.dueDate = dueDate;
            return this;
        }

        public Builder subtotal(BigDecimal subtotal) {
            this.subtotal = subtotal;
            return this;
        }

        public Builder taxRate(BigDecimal taxRate) {
            this.taxRate = taxRate;
            return this;
        }

        public Builder status(InvoiceStatus status) {
            this.status = status;
            return this;
        }

        public Builder clientName(String clientName) {
            this.clientName = clientName;
            return this;
        }

        public Builder clientAddress(String clientAddress) {
            this.clientAddress = clientAddress;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder progressPercentage(BigDecimal progressPercentage) {
            this.progressPercentage = progressPercentage;
            return this;
        }

        public InvoiceRequest build() {
            return new InvoiceRequest(invoiceNumber, projectId, invoiceDate, dueDate, subtotal, taxRate, status,
                    clientName, clientAddress, description, progressPercentage);
        }
    }
}
