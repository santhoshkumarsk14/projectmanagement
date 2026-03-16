package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

/**
 * Attendance audit entry with anomaly flags
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceAuditResponse {
    private UUID attendanceId;
    private UUID workerId;
    private String workerName;
    private String projectName;
    private LocalDate attendanceDate;
    private LocalTime checkInTime;
    private LocalTime checkOutTime;
    private Double hoursWorked;
    
    // Anomaly flags
    private Boolean isLateArrival;
    private Boolean isEarlyDeparture;
    private Boolean isAbsent;
    private Boolean isOvertime;
    private String anomalyReason;
}
