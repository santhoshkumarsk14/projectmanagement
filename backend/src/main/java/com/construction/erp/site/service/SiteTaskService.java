package com.construction.erp.site.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.site.dto.SiteTaskRequest;
import com.construction.erp.site.dto.SiteTaskResponse;
import com.construction.erp.site.dto.TasksByDateRequest;
import com.construction.erp.site.entity.SiteTask;
import com.construction.erp.site.entity.TaskStatus;
import com.construction.erp.site.repository.DailyLogRepository;
import com.construction.erp.site.repository.SiteTaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for SiteTask management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SiteTaskService {

    private final SiteTaskRepository siteTaskRepository;
    private final ProjectRepository projectRepository;
    private final DailyLogRepository dailyLogRepository;

    /**
     * Creates a new site task
     */
    public SiteTaskResponse createSiteTask(SiteTaskRequest request, UUID tenantId) {
        log.info("Creating new site task for tenant: {}", tenantId);

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(
                request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        SiteTask siteTask = SiteTask.builder()
                .project(project)
                .title(request.getTitle())
                .description(request.getDescription())
                .assignedTeam(request.getAssignedTeam())
                .status(request.getStatus())
                .progressPercentage(request.getProgressPercentage())
                .dueDate(request.getDueDate())
                .build();
        siteTask.setTenantId(tenantId);

        SiteTask savedTask = siteTaskRepository.save(siteTask);
        log.info("SiteTask created with ID: {}", savedTask.getId());

        return mapToResponse(savedTask);
    }

    /**
     * Gets a task by ID
     */
    @Transactional(readOnly = true)
    public SiteTaskResponse getSiteTaskById(UUID id, UUID tenantId) {
        log.info("Fetching site task by ID: {} for tenant: {}", id, tenantId);

        SiteTask siteTask = siteTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SiteTask", "id", id));

        if (!siteTask.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("SiteTask", "id", id);
        }

        return mapToResponse(siteTask);
    }

    /**
     * Gets all tasks for tenant
     */
    @Transactional(readOnly = true)
    public List<SiteTaskResponse> getAllSiteTasks(UUID tenantId) {
        log.info("Fetching all site tasks for tenant: {}", tenantId);

        return siteTaskRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets tasks for a project
     */
    @Transactional(readOnly = true)
    public List<SiteTaskResponse> getSiteTasksByProject(UUID projectId, UUID tenantId) {
        log.info("Fetching site tasks for project: {} and tenant: {}", projectId, tenantId);

        return siteTaskRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets tasks by status
     */
    @Transactional(readOnly = true)
    public List<SiteTaskResponse> getSiteTasksByStatus(TaskStatus status, UUID tenantId) {
        log.info("Fetching site tasks with status: {} for tenant: {}", status, tenantId);

        return siteTaskRepository.findByStatusAndTenantIdAndIsDeletedFalse(status, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets tasks by specific date (due date or created date)
     */
    @Transactional(readOnly = true)
    public List<SiteTaskResponse> getTasksByDate(LocalDate date, UUID tenantId) {
        log.info("Fetching site tasks for date: {} and tenant: {}", date, tenantId);

        return siteTaskRepository.findByDueDateAndTenantIdAndIsDeletedFalse(date, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets tasks by date with optional filters
     */
    @Transactional(readOnly = true)
    public List<SiteTaskResponse> getTasksByDateWithFilters(TasksByDateRequest request, UUID tenantId) {
        log.info("Fetching site tasks for date: {} with filters, tenant: {}", request.getDate(), tenantId);

        return siteTaskRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                .filter(task -> {
                    // Filter by date
                    if (request.getDate() != null && task.getDueDate() != null) {
                        if (!task.getDueDate().equals(request.getDate())) {
                            return false;
                        }
                    }
                    // Filter by project
                    if (request.getProjectId() != null && task.getProject() != null) {
                        if (!task.getProject().getId().equals(request.getProjectId())) {
                            return false;
                        }
                    }
                    // Filter by status
                    if (request.getStatus() != null) {
                        if (task.getStatus() == null ||
                                !task.getStatus().name().equals(request.getStatus())) {
                            return false;
                        }
                    }
                    // Filter by assigned team
                    if (request.getAssignedTeam() != null && request.getAssignedTeam() != "") {
                        if (task.getAssignedTeam() == null ||
                                !task.getAssignedTeam().contains(request.getAssignedTeam())) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets tasks in a daily log
     * Note: This requires a relationship between SiteTask and DailyLog
     */
    @Transactional(readOnly = true)
    public List<SiteTaskResponse> getSiteTasksByDailyLog(UUID dailyLogId, UUID tenantId) {
        log.info("Fetching site tasks for daily log: {} and tenant: {}", dailyLogId, tenantId);

        // Check if daily log exists
        dailyLogRepository.findByIdAndTenantIdAndIsDeletedFalse(dailyLogId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("DailyLog", "id", dailyLogId));

        // Since SiteTask doesn't have a direct relationship with DailyLog,
        // we return an empty list or implement based on requirements
        // This can be enhanced by adding a dailyLog reference to SiteTask entity
        log.warn("SiteTask to DailyLog relationship not implemented - returning empty list");
        return List.of();
    }

    /**
     * Updates a task
     */
    public SiteTaskResponse updateSiteTask(UUID id, SiteTaskRequest request, UUID tenantId) {
        log.info("Updating site task with ID: {} in tenant: {}", id, tenantId);

        SiteTask siteTask = siteTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SiteTask", "id", id));

        if (!siteTask.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("SiteTask", "id", id);
        }

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(
                request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        siteTask.setProject(project);
        siteTask.setTitle(request.getTitle());
        siteTask.setDescription(request.getDescription());
        siteTask.setAssignedTeam(request.getAssignedTeam());
        siteTask.setStatus(request.getStatus());
        siteTask.setProgressPercentage(request.getProgressPercentage());
        siteTask.setDueDate(request.getDueDate());

        SiteTask updatedTask = siteTaskRepository.save(siteTask);
        log.info("SiteTask with ID: {} has been updated", id);

        return mapToResponse(updatedTask);
    }

    /**
     * Updates task status
     */
    public SiteTaskResponse updateTaskStatus(UUID id, TaskStatus status, UUID tenantId) {
        log.info("Updating task status for ID: {} to {} in tenant: {}", id, status, tenantId);

        SiteTask siteTask = siteTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SiteTask", "id", id));

        if (!siteTask.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("SiteTask", "id", id);
        }

        siteTask.setStatus(status);
        SiteTask updatedTask = siteTaskRepository.save(siteTask);

        return mapToResponse(updatedTask);
    }

    /**
     * Assigns task to user
     */
    public SiteTaskResponse assignTask(UUID id, String assignedTo, UUID tenantId) {
        log.info("Assigning task with ID: {} to user: {} in tenant: {}", id, assignedTo, tenantId);

        SiteTask siteTask = siteTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SiteTask", "id", id));

        if (!siteTask.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("SiteTask", "id", id);
        }

        // Set the assigned team/user ID - using assignedTo as team identifier
        siteTask.setAssignedTeam("User_" + assignedTo);
        SiteTask updatedTask = siteTaskRepository.save(siteTask);

        return mapToResponse(updatedTask);
    }

    /**
     * Soft deletes a task
     */
    public void deleteSiteTask(UUID id, UUID tenantId) {
        log.info("Soft deleting site task with ID: {} in tenant: {}", id, tenantId);

        SiteTask siteTask = siteTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SiteTask", "id", id));

        if (!siteTask.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("SiteTask", "id", id);
        }

        siteTask.setIsDeleted(true);
        siteTaskRepository.save(siteTask);
        log.info("SiteTask with ID: {} has been soft deleted", id);
    }

    /**
     * Maps SiteTask entity to SiteTaskResponse DTO
     */
    private SiteTaskResponse mapToResponse(SiteTask siteTask) {
        return SiteTaskResponse.builder()
                .id(siteTask.getId())
                .projectId(siteTask.getProject() != null ? siteTask.getProject().getId() : null)
                .projectName(siteTask.getProject() != null ? siteTask.getProject().getName() : null)
                .title(siteTask.getTitle())
                .description(siteTask.getDescription())
                .assignedTeam(siteTask.getAssignedTeam())
                .status(siteTask.getStatus())
                .progressPercentage(siteTask.getProgressPercentage())
                .dueDate(siteTask.getDueDate())
                .createdAt(siteTask.getCreatedAt())
                .updatedAt(siteTask.getUpdatedAt())
                .build();
    }
}
