package com.construction.erp.milestone.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.milestone.dto.MilestoneRequest;
import com.construction.erp.milestone.dto.MilestoneResponse;
import com.construction.erp.milestone.dto.MilestoneUpdateRequest;
import com.construction.erp.milestone.entity.Milestone;
import com.construction.erp.milestone.enums.MilestoneStatus;
import com.construction.erp.milestone.repository.MilestoneRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.service.NotificationService;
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
public class MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final ModelMapper modelMapper;

    /**
     * Create a new milestone for a project
     * Only PROJECT_MANAGER can create milestones
     */
    @Transactional
    public MilestoneResponse createMilestone(UUID tenantId, UUID projectId, MilestoneRequest request) {
        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(projectId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        Milestone milestone = Milestone.builder()
                .project(project)
                .name(request.getName())
                .description(request.getDescription())
                .status(MilestoneStatus.PLANNED)
                .plannedStartDate(request.getPlannedStartDate())
                .plannedEndDate(request.getPlannedEndDate())
                .budgetAllocation(request.getBudgetAllocation())
                .assignedSupervisorId(request.getAssignedSupervisorId())
                .notes(request.getNotes())
                .build();
        
        milestone.setTenantId(tenantId);
        
        Milestone saved = milestoneRepository.save(milestone);

        // Notify supervisor if assigned
        if (request.getAssignedSupervisorId() != null) {
            notificationService.sendNotification(
                    tenantId,
                    "SITE_SUPERVISOR",
                    "Milestone Assigned",
                    "You have been assigned to milestone: " + milestone.getName() + " for project: " + project.getName(),
                    NotificationType.TASK,
                    NotificationPriority.MEDIUM);
        }

        return mapToResponse(saved, tenantId);
    }

    /**
     * Update an existing milestone
     * Only PROJECT_MANAGER can update milestones
     */
    @Transactional
    public MilestoneResponse updateMilestone(UUID tenantId, UUID milestoneId, MilestoneUpdateRequest request) {
        Milestone milestone = milestoneRepository.findByIdAndTenantIdAndIsDeletedFalse(milestoneId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone", "id", milestoneId));

        if (request.getName() != null) {
            milestone.setName(request.getName());
        }
        if (request.getDescription() != null) {
            milestone.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            milestone.setStatus(request.getStatus());
        }
        if (request.getPlannedStartDate() != null) {
            milestone.setPlannedStartDate(request.getPlannedStartDate());
        }
        if (request.getPlannedEndDate() != null) {
            milestone.setPlannedEndDate(request.getPlannedEndDate());
        }
        if (request.getActualStartDate() != null) {
            milestone.setActualStartDate(request.getActualStartDate());
        }
        if (request.getActualEndDate() != null) {
            milestone.setActualEndDate(request.getActualEndDate());
        }
        if (request.getBudgetAllocation() != null) {
            milestone.setBudgetAllocation(request.getBudgetAllocation());
        }
        if (request.getActualCost() != null) {
            milestone.setActualCost(request.getActualCost());
        }
        if (request.getCompletionPercentage() != null) {
            milestone.setCompletionPercentage(request.getCompletionPercentage());
            
            // Auto-update status based on completion
            if (request.getCompletionPercentage() == 100) {
                milestone.setStatus(MilestoneStatus.COMPLETED);
            } else if (request.getCompletionPercentage() > 0) {
                milestone.setStatus(MilestoneStatus.IN_PROGRESS);
            }
        }
        if (request.getAssignedSupervisorId() != null) {
            UUID oldSupervisor = milestone.getAssignedSupervisorId();
            milestone.setAssignedSupervisorId(request.getAssignedSupervisorId());
            
            // Notify new supervisor if changed
            if (!request.getAssignedSupervisorId().equals(oldSupervisor)) {
                notificationService.sendNotification(
                        tenantId,
                        "SITE_SUPERVISOR",
                        "Milestone Reassigned",
                        "You have been assigned to milestone: " + milestone.getName(),
                        NotificationType.TASK,
                        NotificationPriority.MEDIUM);
            }
        }
        if (request.getNotes() != null) {
            milestone.setNotes(request.getNotes());
        }

        Milestone updated = milestoneRepository.save(milestone);
        return mapToResponse(updated, tenantId);
    }

    /**
     * Get all milestones for a project
     */
    public List<MilestoneResponse> getMilestonesByProject(UUID tenantId, UUID projectId) {
        return milestoneRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId).stream()
                .map(m -> mapToResponse(m, tenantId))
                .collect(Collectors.toList());
    }

    /**
     * Get milestone by ID
     */
    public MilestoneResponse getMilestoneById(UUID tenantId, UUID milestoneId) {
        Milestone milestone = milestoneRepository.findByIdAndTenantIdAndIsDeletedFalse(milestoneId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone", "id", milestoneId));
        return mapToResponse(milestone, tenantId);
    }

    /**
     * Delete milestone (soft delete)
     */
    @Transactional
    public void deleteMilestone(UUID tenantId, UUID milestoneId) {
        Milestone milestone = milestoneRepository.findByIdAndTenantIdAndIsDeletedFalse(milestoneId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone", "id", milestoneId));
        milestone.setIsDeleted(true);
        milestoneRepository.save(milestone);
    }

    private MilestoneResponse mapToResponse(Milestone milestone, UUID tenantId) {
        MilestoneResponse response = modelMapper.map(milestone, MilestoneResponse.class);
        response.setProjectId(milestone.getProject().getId());
        response.setProjectName(milestone.getProject().getName());
        
        if (milestone.getAssignedSupervisorId() != null) {
            employeeRepository.findByIdAndTenantIdAndIsDeletedFalse(milestone.getAssignedSupervisorId(), tenantId)
                    .ifPresent(supervisor -> response.setAssignedSupervisorName(supervisor.getFullName()));
        }
        
        return response;
    }
}
