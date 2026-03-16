package com.construction.erp.attendance.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.attendance.enums.EntryMethod;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceRequest {
    @NotNull(message = "Worker ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @NotNull(message = "Date is required")
    private LocalDate attendanceDate;

    private LocalTime timeIn;
    private LocalTime timeOut;
    private BigDecimal breakHours;

    private EntryMethod entryMethod;
    private BigDecimal gpsLatitude;
    private BigDecimal gpsLongitude;
}
