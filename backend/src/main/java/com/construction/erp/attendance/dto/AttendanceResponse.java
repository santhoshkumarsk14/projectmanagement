package com.construction.erp.attendance.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.attendance.enums.AttendanceStatus;
import com.construction.erp.attendance.enums.DayType;
import com.construction.erp.attendance.enums.EntryMethod;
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
public class AttendanceResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID workerId;
    private String workerName;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String projectName;
    private LocalDate attendanceDate;
    private LocalTime timeIn;
    private LocalTime timeOut;
    private BigDecimal actualHours;
    private BigDecimal breakHours;
    private BigDecimal regularHours;
    private BigDecimal otHours;
    private DayType dayType;
    private BigDecimal otMultiplier;
    private EntryMethod entryMethod;
    private AttendanceStatus approvalStatus;
    private boolean isLocked;
    private String rejectionReason;
}
