package com.construction.erp.project.service;

import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.dto.TaskRequest;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.entity.Task;
import com.construction.erp.project.entity.Task.TaskStatus;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.project.repository.TaskRepository;
import com.construction.erp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Transactional
    public Task createTask(TaskRequest request, UUID createdByUserId) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        User createdBy = userRepository.findById(createdByUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Task task = Task.builder()
                .taskName(request.getTaskName())
                .taskDescription(request.getTaskDescription())
                .project(project)
                .creator(createdBy)
                .status(request.getStatus() != null ? request.getStatus() : TaskStatus.PENDING)
                .priority(request.getPriority())
                .startDate(request.getStartDate())
                .dueDate(request.getDueDate())
                .progressPercentage(request.getProgressPercentage() != null ? request.getProgressPercentage() : 0)
                .estimatedHours(request.getEstimatedHours())
                .notes(request.getNotes())
                .build();

        task.setTenantId(TenantContext.getCurrentTenant());

        if (request.getAssignedToUserId() != null) {
            User assignedTo = userRepository.findById(request.getAssignedToUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
        }

        return taskRepository.save(task);
    }

    @Transactional
    public Task updateTask(UUID taskId, TaskRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (request.getTaskName() != null) {
            task.setTaskName(request.getTaskName());
        }
        if (request.getTaskDescription() != null) {
            task.setTaskDescription(request.getTaskDescription());
        }
        if (request.getAssignedToUserId() != null) {
            User assignedTo = userRepository.findById(request.getAssignedToUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
        }
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
            if (request.getStatus() == TaskStatus.COMPLETED) {
                task.setCompletionDate(LocalDateTime.now());
                task.setProgressPercentage(100);
            }
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        if (request.getStartDate() != null) {
            task.setStartDate(request.getStartDate());
        }
        if (request.getDueDate() != null) {
            task.setDueDate(request.getDueDate());
        }
        if (request.getProgressPercentage() != null) {
            task.setProgressPercentage(request.getProgressPercentage());
        }
        if (request.getEstimatedHours() != null) {
            task.setEstimatedHours(request.getEstimatedHours());
        }
        if (request.getNotes() != null) {
            task.setNotes(request.getNotes());
        }

        return taskRepository.save(task);
    }

    @Transactional
    public Task updateTaskProgress(UUID taskId, Integer progressPercentage, TaskStatus status, Double actualHours, String notes) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (progressPercentage != null) {
            task.setProgressPercentage(progressPercentage);
        }
        if (status != null) {
            task.setStatus(status);
            if (status == TaskStatus.COMPLETED) {
                task.setCompletionDate(LocalDateTime.now());
                task.setProgressPercentage(100);
            }
        }
        if (actualHours != null) {
            task.setActualHours(actualHours);
        }
        if (notes != null) {
            task.setNotes(notes);
        }

        return taskRepository.save(task);
    }

    @Transactional(readOnly = true)
    public Task getTaskById(UUID taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    @Transactional(readOnly = true)
    public List<Task> getTasksByProject(UUID projectId) {
        return taskRepository.findByProjectIdAndIsDeletedFalse(projectId);
    }

    @Transactional(readOnly = true)
    public List<Task> getTasksByAssignedUser(UUID userId) {
        return taskRepository.findByAssignedToIdAndIsDeletedFalse(userId);
    }

    @Transactional(readOnly = true)
    public List<Task> getTasksByProjects(List<UUID> projectIds) {
        return taskRepository.findByProjectIdsAndIsDeletedFalse(projectIds);
    }

    @Transactional
    public void deleteTask(UUID taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        task.setIsDeleted(true);
        taskRepository.save(task);
    }
}
