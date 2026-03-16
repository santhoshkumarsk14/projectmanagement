package com.construction.erp.worker.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.worker.dto.WorkerRequest;
import com.construction.erp.worker.dto.WorkerResponse;
import com.construction.erp.worker.service.WorkerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Unified Worker Controller
 * Provides /api/workers endpoints that the frontend calls.
 * Delegates to WorkerService (same service used by admin/hr controllers).
 */
@RestController
@RequestMapping("/api/workers")
@RequiredArgsConstructor
public class UnifiedWorkerController {

    private final WorkerService workerService;

    @GetMapping
    @RequireCapability(Capability.WORKER_VIEW)
    public ResponseEntity<List<WorkerResponse>> getAllWorkers() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.getAllWorkers(tenantId));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.WORKER_VIEW)
    public ResponseEntity<WorkerResponse> getWorkerById(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.getWorkerById(tenantId, id));
    }

    @PostMapping
    @RequireCapability(Capability.WORKER_PROFILE_CREATE)
    public ResponseEntity<WorkerResponse> createWorker(@Valid @RequestBody WorkerRequest workerRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.status(HttpStatus.CREATED).body(workerService.createWorker(tenantId, workerRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.WORKER_PROFILE_EDIT)
    public ResponseEntity<WorkerResponse> updateWorker(
            @PathVariable UUID id,
            @Valid @RequestBody WorkerRequest workerRequest) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.updateWorker(tenantId, id, workerRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.WORKER_DEACTIVATE)
    public ResponseEntity<Void> deleteWorker(@PathVariable UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        workerService.deleteWorker(id, tenantId);
        return ResponseEntity.noContent().build();
    }
}
