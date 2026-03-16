package com.construction.erp.hr.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.worker.dto.WorkerRequest;
import com.construction.erp.worker.dto.WorkerResponse;
import com.construction.erp.worker.service.WorkerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * HR_MANAGER Worker Endpoints
 * Authority: Worker lifecycle management, salary setting, attendance audit
 */
@RestController
@RequestMapping("/api/hr/workers")
@RequiredArgsConstructor
public class HRWorkerController {

    private final WorkerService workerService;

    @GetMapping
    @RequireCapability(Capability.WORKER_VIEW_FULL)
    public ResponseEntity<Page<WorkerResponse>> getAllWorkers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) String search) {

        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(workerService.getAllWorkers(tenantId, pageable, search));
    }

    @GetMapping("/{id}")
    @RequireCapability(value = Capability.WORKER_VIEW_FULL, resourceId = "id", resourceType = "WORKER")
    public ResponseEntity<WorkerResponse> getWorkerById(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.getWorkerById(tenantId, id));
    }

    @PostMapping
    @RequireCapability(Capability.WORKER_PROFILE_CREATE)
    public ResponseEntity<WorkerResponse> createWorker(@Valid @RequestBody WorkerRequest workerRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.createWorker(tenantId, workerRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(value = Capability.WORKER_PROFILE_EDIT, resourceId = "id", resourceType = "WORKER")
    public ResponseEntity<WorkerResponse> updateWorker(
            @PathVariable("id") UUID id,
            @Valid @RequestBody WorkerRequest workerRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.updateWorker(tenantId, id, workerRequest));
    }

    @PostMapping("/{id}/set-salary")
    @RequireCapability(value = Capability.WORKER_SET_SALARY, resourceId = "id", resourceType = "WORKER")
    public ResponseEntity<WorkerResponse> setSalary(
            @PathVariable("id") UUID id,
            @RequestParam BigDecimal dailyRate) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.setSalary(tenantId, id, dailyRate));
    }

    @PostMapping("/{id}/deactivate")
    @RequireCapability(value = Capability.WORKER_DEACTIVATE, resourceId = "id", resourceType = "WORKER")
    public ResponseEntity<WorkerResponse> deactivateWorker(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(workerService.deactivateWorker(tenantId, id));
    }
}
