package com.construction.erp.contract.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.contract.entity.Contract;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractRequest {
    @NotNull(message = "Client ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID clientId;

    @NotBlank(message = "Contract name is required")
    private String contractName;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate endDate;

    private BigDecimal basicRate;

    private BigDecimal weekdayOtMultiplier;
    private BigDecimal restDayMultiplier;
    private BigDecimal publicHolidayMultiplier;
    private BigDecimal publicHolidayOtMultiplier;
    private BigDecimal restDayHolidayMultiplier;

    private String documentPath;
    private Contract.ContractStatus status;
}
