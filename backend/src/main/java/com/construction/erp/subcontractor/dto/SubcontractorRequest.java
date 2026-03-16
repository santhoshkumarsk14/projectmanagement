package com.construction.erp.subcontractor.dto;

import com.construction.erp.subcontractor.enums.SubcontractorStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * DTO for creating/updating Subcontractor
 */
public class SubcontractorRequest {

    @NotBlank(message = "Subcontractor name is required")
    private String name;

    @NotBlank(message = "Registration number is required")
    private String registrationNumber;

    @NotBlank(message = "Trade is required")
    private String trade;

    private String contactPerson;

    @Email(message = "Invalid email format")
    private String email;

    private String phone;

    private String address;

    @NotNull(message = "Status is required")
    private SubcontractorStatus status;

    private Double rating;

    private Boolean bizSafeLevel3;

    private Boolean cidbRegistered;

    public SubcontractorRequest() {
    }

    // Getters and Setters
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
}
