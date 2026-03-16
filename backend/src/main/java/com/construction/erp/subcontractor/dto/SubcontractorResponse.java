package com.construction.erp.subcontractor.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.subcontractor.enums.SubcontractorStatus;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Subcontractor Response
 */
public class SubcontractorResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    private String name;
    private String registrationNumber;
    private String trade;
    private String contactPerson;
    private String email;
    private String phone;
    private String address;
    private SubcontractorStatus status;
    private Double rating;
    private Boolean bizSafeLevel3;
    private Boolean cidbRegistered;
    private Integer totalBids;
    private Integer acceptedBids;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public SubcontractorResponse() {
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

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getTrade() {
        return trade;
    }

    public void setTrade(String trade) {
        this.trade = trade;
    }

    public String getContactPerson() {
        return contactPerson;
    }

    public void setContactPerson(String contactPerson) {
        this.contactPerson = contactPerson;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public SubcontractorStatus getStatus() {
        return status;
    }

    public void setStatus(SubcontractorStatus status) {
        this.status = status;
    }

    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }

    public Boolean getBizSafeLevel3() {
        return bizSafeLevel3;
    }

    public void setBizSafeLevel3(Boolean bizSafeLevel3) {
        this.bizSafeLevel3 = bizSafeLevel3;
    }

    public Boolean getCidbRegistered() {
        return cidbRegistered;
    }

    public void setCidbRegistered(Boolean cidbRegistered) {
        this.cidbRegistered = cidbRegistered;
    }

    public Integer getTotalBids() {
        return totalBids;
    }

    public void setTotalBids(Integer totalBids) {
        this.totalBids = totalBids;
    }

    public Integer getAcceptedBids() {
        return acceptedBids;
    }

    public void setAcceptedBids(Integer acceptedBids) {
        this.acceptedBids = acceptedBids;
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
        private String name;
        private String registrationNumber;
        private String trade;
        private String contactPerson;
        private String email;
        private String phone;
        private String address;
        private SubcontractorStatus status;
        private Double rating;
        private Boolean bizSafeLevel3;
        private Boolean cidbRegistered;
        private Integer totalBids;
        private Integer acceptedBids;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Builder id(UUID id) {
            this.id = id;
            return this;
        }

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder registrationNumber(String registrationNumber) {
            this.registrationNumber = registrationNumber;
            return this;
        }

        public Builder trade(String trade) {
            this.trade = trade;
            return this;
        }

        public Builder contactPerson(String contactPerson) {
            this.contactPerson = contactPerson;
            return this;
        }

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public Builder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public Builder address(String address) {
            this.address = address;
            return this;
        }

        public Builder status(SubcontractorStatus status) {
            this.status = status;
            return this;
        }

        public Builder rating(Double rating) {
            this.rating = rating;
            return this;
        }

        public Builder bizSafeLevel3(Boolean bizSafeLevel3) {
            this.bizSafeLevel3 = bizSafeLevel3;
            return this;
        }

        public Builder cidbRegistered(Boolean cidbRegistered) {
            this.cidbRegistered = cidbRegistered;
            return this;
        }

        public Builder totalBids(Integer totalBids) {
            this.totalBids = totalBids;
            return this;
        }

        public Builder acceptedBids(Integer acceptedBids) {
            this.acceptedBids = acceptedBids;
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

        public SubcontractorResponse build() {
            SubcontractorResponse response = new SubcontractorResponse();
            response.id = this.id;
            response.name = this.name;
            response.registrationNumber = this.registrationNumber;
            response.trade = this.trade;
            response.contactPerson = this.contactPerson;
            response.email = this.email;
            response.phone = this.phone;
            response.address = this.address;
            response.status = this.status;
            response.rating = this.rating;
            response.bizSafeLevel3 = this.bizSafeLevel3;
            response.cidbRegistered = this.cidbRegistered;
            response.totalBids = this.totalBids;
            response.acceptedBids = this.acceptedBids;
            response.createdAt = this.createdAt;
            response.updatedAt = this.updatedAt;
            return response;
        }
    }
}
