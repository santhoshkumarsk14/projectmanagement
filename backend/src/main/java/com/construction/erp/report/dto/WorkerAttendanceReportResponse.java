package com.construction.erp.report.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkerAttendanceReportResponse {
    private LocalDate date;
    private String workerName;
    private String projectName;
    private String timeIn;
    private String timeOut;
    private Double regularHours;
    private Double otHours;
    private String dayType;
    private String status;
}
