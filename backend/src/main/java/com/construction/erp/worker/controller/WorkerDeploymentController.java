package com.construction.erp.worker.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.worker.dto.WorkerDeploymentRequest;
import com.construction.erp.worker.dto.WorkerDeploymentResponse;
import com.construction.erp.worker.service.WorkerDeploymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/worker-deployments")
@RequiredArgsConstructor
public class WorkerDeploymentController {

    private final WorkerDeploymentService deploymentService;

    @GetMapping("/worker/{workerId}")
    @RequireCapability(Capability.WORKER_VIEW_FULL)
    public ResponseEntity<List<WorkerDeploymentResponse>> getWorkerDeployments(@PathVariable UUID workerId) {
        return ResponseEntity.ok(deploymentService.getWorkerDeployments(workerId));
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.PROJECT_VIEW_OPERATIONAL)
    public ResponseEntity<List<WorkerDeploymentResponse>> getProjectDeployments(@PathVariable UUID projectId) {
        return ResponseEntity.ok(deploymentService.getProjectDeployments(projectId));
    }

    @PostMapping
    @RequireCapability(Capability.WORKER_ASSIGN)
    public ResponseEntity<WorkerDeploymentResponse> deployWorker(
            @Valid @RequestBody WorkerDeploymentRequest deploymentRequest) {
        return ResponseEntity.ok(deploymentService.deployWorker(TenantContext.getCurrentTenant(), deploymentRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.WORKER_ASSIGN)
    public ResponseEntity<WorkerDeploymentResponse> updateDeployment(@PathVariable UUID id,
            @Valid @RequestBody WorkerDeploymentRequest deploymentRequest) {
        return ResponseEntity
                .ok(deploymentService.updateDeployment(TenantContext.getCurrentTenant(), id, deploymentRequest));
    }
}
