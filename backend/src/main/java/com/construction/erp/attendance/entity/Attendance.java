package com.construction.erp.attendance.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.attendance.enums.AttendanceStatus;
import com.construction.erp.attendance.enums.DayType;
import com.construction.erp.attendance.enums.EntryMethod;
import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import com.construction.erp.worker.entity.Worker;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "attendance_records", indexes = {
        @Index(name = "idx_att_project_date", columnList = "project_id, attendance_date"),
        @Index(name = "idx_att_worker_date", columnList = "worker_id, attendance_date"),
        @Index(name = "idx_att_status_date", columnList = "approval_status, attendance_date")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attendance extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false, columnDefinition = "CHAR(36)")
    private Worker worker;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false, columnDefinition = "CHAR(36)")
    private Project project;

    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;

    @Column(name = "time_in")
    private LocalTime timeIn;

    @Column(name = "time_out")
    private LocalTime timeOut;

    @Column(name = "actual_hours", precision = 5, scale = 2)
    private BigDecimal actualHours;

    @Column(name = "break_hours", precision = 3, scale = 1)
    private BigDecimal breakHours;

    @Column(name = "regular_hours", precision = 5, scale = 2)
    private BigDecimal regularHours;

    @Column(name = "ot_hours", precision = 5, scale = 2)
    private BigDecimal otHours;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_type", nullable = false)
    private DayType dayType;

    @Column(name = "reg_multiplier", precision = 5, scale = 2)
    private BigDecimal regMultiplier;

    @Column(name = "ot_multiplier", precision = 5, scale = 2)
    private BigDecimal otMultiplier;

    @Enumerated(EnumType.STRING)
    @Column(name = "entry_method", nullable = false)
    private EntryMethod entryMethod;

    @Column(name = "entered_by", columnDefinition = "CHAR(36)")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID enteredBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", nullable = false)
    private AttendanceStatus approvalStatus;

    @Column(name = "approved_by", columnDefinition = "CHAR(36)")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID approvedBy;

    @Column(name = "approved_at")
    private java.time.LocalDateTime approvedAt;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Column(name = "gps_latitude", precision = 10, scale = 8)
    private BigDecimal gpsLatitude;

    @Column(name = "gps_longitude", precision = 11, scale = 8)
    private BigDecimal gpsLongitude;

    @Column(name = "is_locked")
    private boolean isLocked;

    @Column(name = "next_day_crossover")
    private boolean nextDayCrossover; // True if timeOut is on the next day

    @Column(name = "is_absent")
    private boolean isAbsent;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (approvalStatus == null) {
            approvalStatus = AttendanceStatus.PENDING;
        }
        if (entryMethod == null) {
            entryMethod = EntryMethod.MANUAL;
        }
        // Default break logic: 1 hour if not specified, but calculation logic should
        // refinement based on >6 hours
        if (breakHours == null) {
            breakHours = BigDecimal.ONE;
        }
    }
}
