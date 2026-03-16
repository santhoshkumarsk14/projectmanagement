package com.construction.erp.organization.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.organization.enums.Country;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Organization Response
 */
public class OrganizationResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    private String name;
    private String address;
    private String phone;
    private String email;
    private Country country;
    private Double taxRate;
    private String taxRegistrationNumber;
    private String businessRegistrationNumber;
    private Boolean isActive;
    private String currency;
    private String timezone;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String subscriptionPlan;
    private String subscriptionStatus;
    private LocalDateTime subscriptionStartDate;
    private LocalDateTime subscriptionEndDate;
    private LocalDateTime onboardingDate;

    public OrganizationResponse() {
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Country getCountry() {
        return country;
    }

    public void setCountry(Country country) {
        this.country = country;
    }

    public Double getTaxRate() {
        return taxRate;
    }

    public void setTaxRate(Double taxRate) {
        this.taxRate = taxRate;
    }

    public String getTaxRegistrationNumber() {
        return taxRegistrationNumber;
    }

    public void setTaxRegistrationNumber(String taxRegistrationNumber) {
        this.taxRegistrationNumber = taxRegistrationNumber;
    }

    public String getBusinessRegistrationNumber() {
        return businessRegistrationNumber;
    }

    public void setBusinessRegistrationNumber(String businessRegistrationNumber) {
        this.businessRegistrationNumber = businessRegistrationNumber;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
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

    public String getSubscriptionPlan() {
        return subscriptionPlan;
    }

    public void setSubscriptionPlan(String subscriptionPlan) {
        this.subscriptionPlan = subscriptionPlan;
    }

    public String getSubscriptionStatus() {
        return subscriptionStatus;
    }

    public void setSubscriptionStatus(String subscriptionStatus) {
        this.subscriptionStatus = subscriptionStatus;
    }

    public LocalDateTime getSubscriptionStartDate() {
        return subscriptionStartDate;
    }

    public void setSubscriptionStartDate(LocalDateTime subscriptionStartDate) {
        this.subscriptionStartDate = subscriptionStartDate;
    }

    public LocalDateTime getSubscriptionEndDate() {
        return subscriptionEndDate;
    }

    public void setSubscriptionEndDate(LocalDateTime subscriptionEndDate) {
        this.subscriptionEndDate = subscriptionEndDate;
    }

    public LocalDateTime getOnboardingDate() {
        return onboardingDate;
    }

    public void setOnboardingDate(LocalDateTime onboardingDate) {
        this.onboardingDate = onboardingDate;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID id;
        private String name;
        private String address;
        private String phone;
        private String email;
        private Country country;
        private Double taxRate;
        private String taxRegistrationNumber;
        private String businessRegistrationNumber;
        private Boolean isActive;
        private String currency;
        private String timezone;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private String subscriptionPlan;
        private String subscriptionStatus;
        private LocalDateTime subscriptionStartDate;
        private LocalDateTime subscriptionEndDate;
        private LocalDateTime onboardingDate;

        public Builder id(UUID id) {
            this.id = id;
            return this;
        }

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder address(String address) {
            this.address = address;
            return this;
        }

        public Builder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public Builder country(Country country) {
            this.country = country;
            return this;
        }

        public Builder taxRate(Double taxRate) {
            this.taxRate = taxRate;
            return this;
        }

        public Builder taxRegistrationNumber(String taxRegistrationNumber) {
            this.taxRegistrationNumber = taxRegistrationNumber;
            return this;
        }

        public Builder businessRegistrationNumber(String businessRegistrationNumber) {
            this.businessRegistrationNumber = businessRegistrationNumber;
            return this;
        }

        public Builder isActive(Boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public Builder currency(String currency) {
            this.currency = currency;
            return this;
        }

        public Builder timezone(String timezone) {
            this.timezone = timezone;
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

        public Builder subscriptionPlan(String subscriptionPlan) {
            this.subscriptionPlan = subscriptionPlan;
            return this;
        }

        public Builder subscriptionStatus(String subscriptionStatus) {
            this.subscriptionStatus = subscriptionStatus;
            return this;
        }

        public Builder subscriptionStartDate(LocalDateTime subscriptionStartDate) {
            this.subscriptionStartDate = subscriptionStartDate;
            return this;
        }

        public Builder subscriptionEndDate(LocalDateTime subscriptionEndDate) {
            this.subscriptionEndDate = subscriptionEndDate;
            return this;
        }

        public Builder onboardingDate(LocalDateTime onboardingDate) {
            this.onboardingDate = onboardingDate;
            return this;
        }

        public OrganizationResponse build() {
            OrganizationResponse response = new OrganizationResponse();
            response.id = this.id;
            response.name = this.name;
            response.address = this.address;
            response.phone = this.phone;
            response.email = this.email;
            response.country = this.country;
            response.taxRate = this.taxRate;
            response.taxRegistrationNumber = this.taxRegistrationNumber;
            response.businessRegistrationNumber = this.businessRegistrationNumber;
            response.isActive = this.isActive;
            response.currency = this.currency;
            response.timezone = this.timezone;
            response.createdAt = this.createdAt;
            response.updatedAt = this.updatedAt;
            response.subscriptionPlan = this.subscriptionPlan;
            response.subscriptionStatus = this.subscriptionStatus;
            response.subscriptionStartDate = this.subscriptionStartDate;
            response.subscriptionEndDate = this.subscriptionEndDate;
            response.onboardingDate = this.onboardingDate;
            return response;
        }
    }
}
