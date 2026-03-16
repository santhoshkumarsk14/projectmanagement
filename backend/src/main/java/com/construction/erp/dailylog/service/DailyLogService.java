package com.construction.erp.dailylog.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.dailylog.dto.DailyLogRequest;
import com.construction.erp.dailylog.dto.DailyLogResponse;
import com.construction.erp.dailylog.entity.DailyLog;
import com.construction.erp.dailylog.repository.DailyLogRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.employee.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DailyLogService {

    private final DailyLogRepository dailyLogRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;
    private final ModelMapper modelMapper;

    /**
     * Create a daily log entry
     * SITE_SUPERVISOR creates logs for their assigned project
     */
    @Transactional
    public DailyLogResponse createDailyLog(UUID tenantId, UUID projectId, UUID supervisorId, DailyLogRequest request) {
        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(projectId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        DailyLog dailyLog = DailyLog.builder()
                .project(project)
                .logDate(request.getLogDate())
                .supervisorId(supervisorId)
                .workCompleted(request.getWorkCompleted())
                .materialsUsed(request.getMaterialsUsed())
                .equipmentUsed(request.getEquipmentUsed())
                .workersPresent(request.getWorkersPresent())
                .safetyIncidents(request.getSafetyIncidents())
                .weatherConditions(request.getWeatherConditions())
                .issues(request.getIssues())
                .notes(request.getNotes())
                .build();
        
        dailyLog.setTenantId(tenantId);
        
        DailyLog saved = dailyLogRepository.save(dailyLog);
        return mapToResponse(saved, tenantId);
    }

    /**
     * Get all daily logs for a project
     */
    public List<DailyLogResponse> getDailyLogsByProject(UUID tenantId, UUID projectId) {
        return dailyLogRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId).stream()
                .map(log -> mapToResponse(log, tenantId))
                .collect(Collectors.toList());
    }

    /**
     * Get daily logs by supervisor
     */
    public List<DailyLogResponse> getDailyLogsBySupervisor(UUID tenantId, UUID supervisorId) {
        return dailyLogRepository.findBySupervisorIdAndTenantIdAndIsDeletedFalse(supervisorId, tenantId).stream()
                .map(log -> mapToResponse(log, tenantId))
                .collect(Collectors.toList());
    }

    /**
     * Get a single daily log by ID
     */
    public DailyLogResponse getDailyLogById(UUID tenantId, UUID dailyLogId) {
        DailyLog log = dailyLogRepository.findByIdAndTenantIdAndIsDeletedFalse(dailyLogId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Daily Log", "id", dailyLogId));
        return mapToResponse(log, tenantId);
    }

    /**
     * Update a daily log
     */
    @Transactional
    public DailyLogResponse updateDailyLog(UUID tenantId, UUID dailyLogId, DailyLogRequest request) {
        DailyLog log = dailyLogRepository.findByIdAndTenantIdAndIsDeletedFalse(dailyLogId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Daily Log", "id", dailyLogId));

        log.setLogDate(request.getLogDate());
        log.setWorkCompleted(request.getWorkCompleted());
        log.setMaterialsUsed(request.getMaterialsUsed());
        log.setEquipmentUsed(request.getEquipmentUsed());
        log.setWorkersPresent(request.getWorkersPresent());
        log.setSafetyIncidents(request.getSafetyIncidents());
        log.setWeatherConditions(request.getWeatherConditions());
        log.setIssues(request.getIssues());
        log.setNotes(request.getNotes());

        DailyLog updated = dailyLogRepository.save(log);
        return mapToResponse(updated, tenantId);
    }

    /**
     * Delete a daily log (soft delete)
     */
    @Transactional
    public void deleteDailyLog(UUID tenantId, UUID dailyLogId) {
        DailyLog log = dailyLogRepository.findByIdAndTenantIdAndIsDeletedFalse(dailyLogId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Daily Log", "id", dailyLogId));
        log.setIsDeleted(true);
        dailyLogRepository.save(log);
    }

    private DailyLogResponse mapToResponse(DailyLog log, UUID tenantId) {
        DailyLogResponse response = modelMapper.map(log, DailyLogResponse.class);
        response.setProjectId(log.getProject().getId());
        response.setProjectName(log.getProject().getName());
        
        employeeRepository.findByIdAndTenantIdAndIsDeletedFalse(log.getSupervisorId(), tenantId)
                .ifPresent(supervisor -> response.setSupervisorName(supervisor.getFullName()));
        
        return response;
    }
}
