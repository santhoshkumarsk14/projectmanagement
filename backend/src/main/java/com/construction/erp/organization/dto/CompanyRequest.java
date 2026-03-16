package com.construction.erp.organization.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyRequest {

    @NotBlank(message = "Company name is required")
    private String name;

    private String registrationNumber;
    private String address;
    private String phone;
    private String email;
    private String industry;
}
