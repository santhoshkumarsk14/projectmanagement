package com.construction.erp.client.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.client.entity.Client;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    private String clientName;
    private String companyRegNo;
    private String contactPerson;
    private String contactPhone;
    private String contactEmail;
    private String billingAddress;
    private Integer paymentTermsDays;
    private Client.ClientStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
