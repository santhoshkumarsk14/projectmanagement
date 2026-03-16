package com.construction.erp.worker.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.worker.entity.WorkerCategory;
import com.construction.erp.worker.service.WorkerCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/worker-categories")
@RequiredArgsConstructor
public class WorkerCategoryController {

    private final WorkerCategoryService categoryService;

    @GetMapping
    @RequireCapability(Capability.WORKER_VIEW_FULL)
    public ResponseEntity<List<WorkerCategory>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories(TenantContext.getCurrentTenant()));
    }

    @PostMapping
    @RequireCapability(Capability.WORKER_PROFILE_CREATE)
    public ResponseEntity<WorkerCategory> createCategory(@RequestBody WorkerCategory category) {
        return ResponseEntity.ok(
                categoryService.createCategory(category.getName(), category.getDescription(),
                        TenantContext.getCurrentTenant()));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.WORKER_PROFILE_EDIT)
    public ResponseEntity<WorkerCategory> updateCategory(@PathVariable UUID id, @RequestBody WorkerCategory category) {
        return ResponseEntity.ok(categoryService.updateCategory(id, category.getName(), category.getDescription(),
                TenantContext.getCurrentTenant()));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.WORKER_PROFILE_EDIT)
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID id) {
        categoryService.deleteCategory(id, TenantContext.getCurrentTenant());
        return ResponseEntity.noContent().build();
    }
}
