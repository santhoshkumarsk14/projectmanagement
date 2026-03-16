package com.construction.erp.contract.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.contract.entity.Contract;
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
public class ContractResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID clientId;
    private String clientName;
    private String contractName;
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
