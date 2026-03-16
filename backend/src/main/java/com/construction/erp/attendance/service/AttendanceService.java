package com.construction.erp.attendance.service;

import com.construction.erp.attendance.dto.AttendanceRequest;
import com.construction.erp.attendance.dto.AttendanceResponse;
import com.construction.erp.attendance.entity.Attendance;
import com.construction.erp.attendance.enums.AttendanceStatus;
import com.construction.erp.attendance.enums.DayType;
import com.construction.erp.attendance.repository.AttendanceRepository;
import com.construction.erp.common.exception.BusinessValidationException;
import com.construction.erp.common.exception.DuplicateResourceException;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.contract.entity.Contract;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.enums.DeploymentStatus;
import com.construction.erp.worker.repository.WorkerDeploymentRepository;
import com.construction.erp.worker.repository.WorkerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final WorkerRepository workerRepository;
    private final ProjectRepository projectRepository;
    private final WorkerDeploymentRepository deploymentRepository;
    private final PublicHolidayService holidayService;
    private final ModelMapper modelMapper;

    public List<AttendanceResponse> getProjectAttendance(UUID projectId, LocalDate start, LocalDate end) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return attendanceRepository.findByProjectIdAndTenantIdAndAttendanceDateBetween(projectId, tenantId, start, end)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get worker's attendance status for today
     */
    public java.util.Map<String, Object> getWorkerAttendanceStatus(UUID tenantId, UUID workerId) {
        LocalDate today = LocalDate.now();
        java.util.Map<String, Object> status = new java.util.LinkedHashMap<>();
        
        var attendanceOpt = attendanceRepository.findByWorkerIdAndTenantIdAndAttendanceDateAndIsDeletedFalse(
                workerId, tenantId, today);
        
        if (attendanceOpt.isPresent()) {
            var att = attendanceOpt.get();
            status.put("checkedIn", true);
            status.put("status", att.getTimeOut() == null ? "CHECKED_IN" : "CHECKED_OUT");
            status.put("checkInTime", att.getTimeIn() != null ? att.getTimeIn().toString() : null);
            status.put("checkOutTime", att.getTimeOut() != null ? att.getTimeOut().toString() : null);
            status.put("hoursWorked", att.getActualHours() != null ? att.getActualHours().toString() : "0");
        } else {
            status.put("checkedIn", false);
            status.put("status", "NOT_CHECKED_IN");
            status.put("checkInTime", null);
            status.put("checkOutTime", null);
            status.put("hoursWorked", "0");
        }
        
        return status;
    }

    @Transactional
    public AttendanceResponse createAttendance(UUID tenantId, UUID userId, AttendanceRequest request) {
        // Validation 1: Deployed?
        boolean isDeployed = deploymentRepository.findByWorkerIdAndTenantId(request.getWorkerId(), tenantId).stream()
                .anyMatch(d -> d.getProject().getId().equals(request.getProjectId())
                        && d.getStatus() == DeploymentStatus.ACTIVE
                        && !request.getAttendanceDate().isBefore(d.getStartDate())
                        && (d.getEndDate() == null || !request.getAttendanceDate().isAfter(d.getEndDate())));

        if (!isDeployed) {
            throw new BusinessValidationException("Worker is not officially deployed to this project on this date.");
        }

        // Validation 2: No duplicates
        if (attendanceRepository.existsByWorkerIdAndTenantIdAndAttendanceDateAndIsDeletedFalse(request.getWorkerId(),
                tenantId, request.getAttendanceDate())) {
            throw new DuplicateResourceException("Attendance", "attendanceDate", request.getAttendanceDate());
        }

        Worker worker = workerRepository.findByIdAndTenantId(request.getWorkerId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", request.getWorkerId()));

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        Attendance attendance = Attendance.builder()
                .worker(worker)
                .project(project)
                .attendanceDate(request.getAttendanceDate())
                .timeIn(request.getTimeIn())
                .timeOut(request.getTimeOut())
                .breakHours(request.getBreakHours() != null ? request.getBreakHours() : BigDecimal.ONE)
                .entryMethod(request.getEntryMethod())
                .gpsLatitude(request.getGpsLatitude())
                .gpsLongitude(request.getGpsLongitude())
                .enteredBy(userId)
                .approvalStatus(AttendanceStatus.PENDING)
                .isLocked(false)
                .build();
        attendance.setTenantId(tenantId);

        calculateHoursAndMultipliers(attendance, project.getContract());

        return mapToResponse(attendanceRepository.save(attendance));
    }

    /**
     * The Hours Calculation Engine
     */
    private void calculateHoursAndMultipliers(Attendance attendance, Contract contract) {
        if (attendance.getTimeIn() == null || attendance.getTimeOut() == null) {
            attendance.setActualHours(BigDecimal.ZERO);
            attendance.setRegularHours(BigDecimal.ZERO);
            attendance.setOtHours(BigDecimal.ZERO);
            return;
        }

        // 1. Calculate Duration handling midnight crossover
        long minutes = Duration.between(attendance.getTimeIn(), attendance.getTimeOut()).toMinutes();
        if (minutes < 0) {
            minutes += 24 * 60; // Add 24 hours if crosses midnight
            attendance.setNextDayCrossover(true);
        }

        BigDecimal rawHours = BigDecimal.valueOf(minutes)
                .divide(new BigDecimal("60"), 2, RoundingMode.HALF_UP);

        // 2. Auto Break Deduction (> 6 hours)
        if (rawHours.compareTo(new BigDecimal("6")) > 0) {
            rawHours = rawHours.subtract(attendance.getBreakHours());
        }
        attendance.setActualHours(rawHours.max(BigDecimal.ZERO));

        // 3. Determine Day Type
        LocalDate date = attendance.getAttendanceDate();
        boolean isHoliday = holidayService.isHoliday(date, attendance.getTenantId());
        boolean isSaturday = date.getDayOfWeek() == DayOfWeek.SATURDAY;
        // Sunday usually treated as Rest Day or Holiday too. Assuming Malaysian
        // Defaults.
        boolean isSunday = date.getDayOfWeek() == DayOfWeek.SUNDAY;

        DayType dayType = DayType.WEEKDAY;
        if (isHoliday && (isSaturday || isSunday))
            dayType = DayType.REST_DAY_HOLIDAY;
        else if (isHoliday)
            dayType = DayType.PUBLIC_HOLIDAY;
        else if (isSaturday || isSunday)
            dayType = DayType.REST_DAY;

        attendance.setDayType(dayType);

        // 4. Threshold and Multipliers Logic
        BigDecimal threshold = new BigDecimal("8");
        BigDecimal reg = attendance.getActualHours().min(threshold);
        BigDecimal ot = attendance.getActualHours().subtract(reg).max(BigDecimal.ZERO);

        BigDecimal regMulti = BigDecimal.ONE;
        BigDecimal otMulti = BigDecimal.ONE;

        // Apply contract specific rules or defaults
        if (contract != null) {
            switch (dayType) {
                case WEEKDAY:
                    regMulti = BigDecimal.ONE;
                    otMulti = contract.getWeekdayOtMultiplier();
                    break;
                case REST_DAY:
                    regMulti = contract.getRestDayMultiplier();
                    otMulti = contract.getRestDayMultiplier();
                    break;
                case PUBLIC_HOLIDAY:
                    regMulti = contract.getPublicHolidayMultiplier();
                    otMulti = contract.getPublicHolidayOtMultiplier();
                    break;
                case REST_DAY_HOLIDAY:
                    regMulti = contract.getRestDayHolidayMultiplier();
                    otMulti = contract.getRestDayHolidayMultiplier();
                    break;
            }
        } else {
            // Fallback defaults
            switch (dayType) {
                case WEEKDAY:
                    otMulti = new BigDecimal("1.5");
                    break;
                case REST_DAY:
                    regMulti = new BigDecimal("2.0");
                    otMulti = new BigDecimal("2.0");
                    break;
                case PUBLIC_HOLIDAY:
                    regMulti = new BigDecimal("2.0");
                    otMulti = new BigDecimal("3.0");
                    break;
                case REST_DAY_HOLIDAY:
                    regMulti = new BigDecimal("3.0");
                    otMulti = new BigDecimal("3.0");
                    break;
            }
        }

        attendance.setRegularHours(reg);
        attendance.setOtHours(ot);
        attendance.setRegMultiplier(regMulti);
        attendance.setOtMultiplier(otMulti);
    }

    @Transactional
    public AttendanceResponse approveAttendance(UUID tenantId, UUID approverId, UUID attendanceId) {
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .filter(a -> a.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", "id", attendanceId));

        attendance.setApprovalStatus(AttendanceStatus.APPROVED);
        attendance.setApprovedBy(approverId);
        attendance.setApprovedAt(LocalDateTime.now());
        attendance.setLocked(true);

        return mapToResponse(attendanceRepository.save(attendance));
    }

    @Transactional
    public void rejectAttendance(UUID tenantId, UUID attendanceId, String reason) {
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .filter(a -> a.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", "id", attendanceId));

        attendance.setApprovalStatus(AttendanceStatus.REJECTED);
        attendance.setRejectionReason(reason);
        attendance.setLocked(false);

        attendanceRepository.save(attendance);
    }

    /**
     * Worker self-service: Check in
     */
    @Transactional
    public AttendanceResponse checkIn(UUID tenantId, UUID workerId) {
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        
        // Check if already checked in today
        if (attendanceRepository.existsByWorkerIdAndTenantIdAndAttendanceDateAndIsDeletedFalse(
                workerId, tenantId, today)) {
            throw new DuplicateResourceException("Attendance", "attendanceDate", today);
        }
        
        Worker worker = workerRepository.findByIdAndTenantId(workerId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", workerId));
        
        // Get current project deployment
        UUID currentProjectId = worker.getCurrentProjectId();
        if (currentProjectId == null) {
            throw new BusinessValidationException("You are not currently assigned to any project.");
        }
        
        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(currentProjectId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", currentProjectId));
        
        Attendance attendance = Attendance.builder()
                .worker(worker)
                .project(project)
                .attendanceDate(today)
                .timeIn(now.toLocalTime())
                .breakHours(BigDecimal.ONE)
                .entryMethod(com.construction.erp.attendance.enums.EntryMethod.SELF_SERVICE)
                .enteredBy(workerId)
                .approvalStatus(AttendanceStatus.PENDING)
                .isLocked(false)
                .build();
        attendance.setTenantId(tenantId);
        
        return mapToResponse(attendanceRepository.save(attendance));
    }

    /**
     * Worker self-service: Check out
     */
    @Transactional
    public AttendanceResponse checkOut(UUID tenantId, UUID workerId) {
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        
        Attendance attendance = attendanceRepository.findByWorkerIdAndTenantIdAndAttendanceDateAndIsDeletedFalse(
                workerId, tenantId, today)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", "date", today));
        
        if (attendance.getTimeOut() != null) {
            throw new BusinessValidationException("You have already checked out today.");
        }
        
        attendance.setTimeOut(now.toLocalTime());
        
        // Calculate hours
        Project project = attendance.getProject();
        calculateHoursAndMultipliers(attendance, project.getContract());
        
        return mapToResponse(attendanceRepository.save(attendance));
    }

    /**
     * HR_MANAGER - Attendance audit with anomaly detection
     */
    public List<com.construction.erp.dto.response.AttendanceAuditResponse> getAttendanceAudit(
            UUID tenantId, LocalDate startDate, LocalDate endDate, UUID projectId) {
        
        List<Attendance> records = projectId != null
                ? attendanceRepository.findByProjectIdAndTenantIdAndAttendanceDateBetween(projectId, tenantId, startDate, endDate)
                : attendanceRepository.findByTenantIdAndAttendanceDateBetween(tenantId, startDate, endDate);

        return records.stream().map(att -> {
            boolean isLate = att.getTimeIn() != null && att.getTimeIn().isAfter(java.time.LocalTime.of(8, 15));
            boolean isEarly = att.getTimeOut() != null && att.getTimeOut().isBefore(java.time.LocalTime.of(17, 0));
            boolean isOvertime = att.getActualHours() != null && att.getActualHours().compareTo(new BigDecimal("8")) > 0;
            boolean isAbsent = att.getTimeIn() == null;

            return com.construction.erp.dto.response.AttendanceAuditResponse.builder()
                    .attendanceId(att.getId())
                    .workerId(att.getWorker().getId())
                    .workerName(att.getWorker().getFullName())
                    .projectName(att.getProject().getName())
                    .attendanceDate(att.getAttendanceDate())
                    .checkInTime(att.getTimeIn())
                    .checkOutTime(att.getTimeOut())
                    .hoursWorked(att.getActualHours() != null ? att.getActualHours().doubleValue() : 0.0)
                    .isLateArrival(isLate)
                    .isEarlyDeparture(isEarly)
                    .isAbsent(isAbsent)
                    .isOvertime(isOvertime)
                    .anomalyReason(buildAnomalyReason(isLate, isEarly, isAbsent, isOvertime))
                    .build();
        }).collect(Collectors.toList());
    }

    private String buildAnomalyReason(boolean late, boolean early, boolean absent, boolean overtime) {
        if (absent) return "Absent";
        if (late && early) return "Late arrival and early departure";
        if (late) return "Late arrival (after 8:15 AM)";
        if (early) return "Early departure (before 5:00 PM)";
        if (overtime) return "Overtime work";
        return null;
    }

    private AttendanceResponse mapToResponse(Attendance attendance) {
        AttendanceResponse response = modelMapper.map(attendance, AttendanceResponse.class);
        response.setWorkerId(attendance.getWorker().getId());
        response.setWorkerName(attendance.getWorker().getFullName());
        response.setProjectId(attendance.getProject().getId());
        response.setProjectName(attendance.getProject().getName());
        return response;
    }
}
