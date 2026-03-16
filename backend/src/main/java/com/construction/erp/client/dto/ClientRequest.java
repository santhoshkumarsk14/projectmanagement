package com.construction.erp.client.dto;

import com.construction.erp.client.entity.Client;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientRequest {
    @NotBlank(message = "Client name is required")
    private String clientName;
    private String companyRegNo;
    private String contactPerson;
    private String contactPhone;
    @Email(message = "Invalid email format")
    private String contactEmail;
    private String billingAddress;
    private Integer paymentTermsDays;
    private Client.ClientStatus status;
}
