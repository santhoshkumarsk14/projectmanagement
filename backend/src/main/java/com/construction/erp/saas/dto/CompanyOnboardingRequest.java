package com.construction.erp.saas.dto;

import com.construction.erp.organization.enums.Country;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for onboarding a new company by Super Admin
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyOnboardingRequest {

    // Organization Details
    @NotBlank(message = "Organization name is required")
    private String organizationName;

    @NotNull(message = "Country is required")
    private Country country;

    private String address;
    private String subscriptionPlan; // FREE, BASIC, PREMIUM, ENTERPRISE

    private Integer trialDays;

    // Admin Account Details
    @NotBlank(message = "Admin email is required")
    @Email(message = "Invalid email format")
    private String adminEmail;

    @NotBlank(message = "Admin first name is required")
    private String adminFirstName;

    @NotBlank(message = "Admin last name is required")
    private String adminLastName;
}
