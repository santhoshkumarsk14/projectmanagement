package com.construction.erp.settings.dto;

/**
 * DTO for Tax Settings Response
 */
public class TaxSettingsResponse {

    private String id;
    private String taxName;
    private String taxCode;
    private Double taxRate;
    private String description;
    private Boolean isActive;
    private Boolean isDefault;
    private String taxType;
    private String effectiveDate;
    private String expirationDate;
    private Boolean compoundTax;
    private String createdAt;
    private String updatedAt;

    public TaxSettingsResponse() {
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTaxName() {
        return taxName;
    }

    public void setTaxName(String taxName) {
        this.taxName = taxName;
    }

    public String getTaxCode() {
        return taxCode;
    }

    public void setTaxCode(String taxCode) {
        this.taxCode = taxCode;
    }

    public Double getTaxRate() {
        return taxRate;
    }

    public void setTaxRate(Double taxRate) {
        this.taxRate = taxRate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public Boolean getIsDefault() {
        return isDefault;
    }

    public void setIsDefault(Boolean isDefault) {
        this.isDefault = isDefault;
    }

    public String getTaxType() {
        return taxType;
    }

    public void setTaxType(String taxType) {
        this.taxType = taxType;
    }

    public String getEffectiveDate() {
        return effectiveDate;
    }

    public void setEffectiveDate(String effectiveDate) {
        this.effectiveDate = effectiveDate;
    }

    public String getExpirationDate() {
        return expirationDate;
    }

    public void setExpirationDate(String expirationDate) {
        this.expirationDate = expirationDate;
    }

    public Boolean getCompoundTax() {
        return compoundTax;
    }

    public void setCompoundTax(Boolean compoundTax) {
        this.compoundTax = compoundTax;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static class Builder {
        private String id;
        private String taxName;
        private String taxCode;
        private Double taxRate;
        private String description;
        private Boolean isActive;
        private Boolean isDefault;
        private String taxType;
        private String effectiveDate;
        private String expirationDate;
        private Boolean compoundTax;
        private String createdAt;
        private String updatedAt;

        public Builder id(String id) {
            this.id = id;
            return this;
        }

        public Builder taxName(String taxName) {
            this.taxName = taxName;
            return this;
        }

        public Builder taxCode(String taxCode) {
            this.taxCode = taxCode;
            return this;
        }

        public Builder taxRate(Double taxRate) {
            this.taxRate = taxRate;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public Builder isDefault(Boolean isDefault) {
            this.isDefault = isDefault;
            return this;
        }

        public Builder taxType(String taxType) {
            this.taxType = taxType;
            return this;
        }

        public Builder effectiveDate(String effectiveDate) {
            this.effectiveDate = effectiveDate;
            return this;
        }

        public Builder expirationDate(String expirationDate) {
            this.expirationDate = expirationDate;
            return this;
        }

        public Builder compoundTax(Boolean compoundTax) {
            this.compoundTax = compoundTax;
            return this;
        }

        public Builder createdAt(String createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Builder updatedAt(String updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public TaxSettingsResponse build() {
            TaxSettingsResponse response = new TaxSettingsResponse();
            response.id = this.id;
            response.taxName = this.taxName;
            response.taxCode = this.taxCode;
            response.taxRate = this.taxRate;
            response.description = this.description;
            response.isActive = this.isActive;
            response.isDefault = this.isDefault;
            response.taxType = this.taxType;
            response.effectiveDate = this.effectiveDate;
            response.expirationDate = this.expirationDate;
            response.compoundTax = this.compoundTax;
            response.createdAt = this.createdAt;
            response.updatedAt = this.updatedAt;
            return response;
        }
    }
}
