package com.construction.erp.project.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.project.dto.TaskRequest;
import com.construction.erp.project.entity.Task;
import com.construction.erp.project.entity.Task.TaskStatus;
import com.construction.erp.project.service.TaskService;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    /**
     * Create Task - PROJECT_MANAGER only
     */
    @PostMapping
    @RequireCapability(Capability.TASK_CREATE)
    public ResponseEntity<Task> createTask(
            @RequestBody TaskRequest request,
            Authentication authentication) {
        UUID createdByUserId = UUID.fromString(authentication.getName());
        Task task = taskService.createTask(request, createdByUserId);
        return ResponseEntity.status(HttpStatus.CREATED).body(task);
    }

    /**
     * Assign Task - PROJECT_MANAGER and SITE_SUPERVISOR
     */
    @PutMapping("/{taskId}/assign")
    @RequireCapability(Capability.TASK_ASSIGN)
    public ResponseEntity<Task> assignTask(
            @PathVariable UUID taskId,
            @RequestBody Map<String, UUID> body) {
        UUID assignedToUserId = body.get("assignedToUserId");
        TaskRequest request = TaskRequest.builder()
                .assignedToUserId(assignedToUserId)
                .build();
        Task task = taskService.updateTask(taskId, request);
        return ResponseEntity.ok(task);
    }

    /**
     * Update Task - PROJECT_MANAGER
     */
    @PutMapping("/{taskId}")
    @RequireCapability(Capability.TASK_UPDATE)
    public ResponseEntity<Task> updateTask(
            @PathVariable UUID taskId,
            @RequestBody TaskRequest request) {
        Task task = taskService.updateTask(taskId, request);
        return ResponseEntity.ok(task);
    }

    /**
     * Update Task Progress - WORKER only
     */
    @PutMapping("/{taskId}/progress")
    @RequireCapability(Capability.TASK_UPDATE_PROGRESS)
    public ResponseEntity<Task> updateTaskProgress(
            @PathVariable UUID taskId,
            @RequestBody Map<String, Object> body) {
        Integer progressPercentage = body.get("progressPercentage") != null 
                ? (Integer) body.get("progressPercentage") : null;
        String statusStr = (String) body.get("status");
        TaskStatus status = statusStr != null ? TaskStatus.valueOf(statusStr) : null;
        Double actualHours = body.get("actualHours") != null 
                ? ((Number) body.get("actualHours")).doubleValue() : null;
        String notes = (String) body.get("notes");

        Task task = taskService.updateTaskProgress(taskId, progressPercentage, status, actualHours, notes);
        return ResponseEntity.ok(task);
    }

    /**
     * View Tasks - PROJECT_MANAGER, SITE_SUPERVISOR, WORKER
     */
    @GetMapping("/{taskId}")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<Task> getTask(@PathVariable UUID taskId) {
        Task task = taskService.getTaskById(taskId);
        return ResponseEntity.ok(task);
    }

    /**
     * View Tasks by Project - PROJECT_MANAGER, SITE_SUPERVISOR
     */
    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<List<Task>> getTasksByProject(@PathVariable UUID projectId) {
        List<Task> tasks = taskService.getTasksByProject(projectId);
        return ResponseEntity.ok(tasks);
    }

    /**
     * View My Assigned Tasks - WORKER, SITE_SUPERVISOR, PROJECT_MANAGER
     */
    @GetMapping("/my-tasks")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<List<Task>> getMyTasks(Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());
        List<Task> tasks = taskService.getTasksByAssignedUser(userId);
        return ResponseEntity.ok(tasks);
    }

    /**
     * View Tasks by User - PROJECT_MANAGER
     */
    @GetMapping("/user/{userId}")
    @RequireCapability(Capability.TASK_VIEW)
    public ResponseEntity<List<Task>> getTasksByUser(@PathVariable UUID userId) {
        List<Task> tasks = taskService.getTasksByAssignedUser(userId);
        return ResponseEntity.ok(tasks);
    }

    /**
     * Delete Task - PROJECT_MANAGER only
     */
    @DeleteMapping("/{taskId}")
    @RequireCapability(Capability.TASK_CREATE)
    public ResponseEntity<Void> deleteTask(@PathVariable UUID taskId) {
        taskService.deleteTask(taskId);
        return ResponseEntity.noContent().build();
    }
}
