package com.construction.erp.worker.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.worker.entity.WorkerCategory;
import com.construction.erp.worker.repository.WorkerCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WorkerCategoryService {

    private final WorkerCategoryRepository categoryRepository;

    public List<WorkerCategory> getAllCategories(UUID tenantId) {
        return categoryRepository.findByTenantId(tenantId);
    }

    public WorkerCategory getCategoryById(UUID id, UUID tenantId) {
        return categoryRepository.findById(id)
                .filter(c -> c.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("WorkerCategory", "id", id));
    }

    @Transactional
    public WorkerCategory createCategory(String name, String description, UUID tenantId) {
        WorkerCategory category = WorkerCategory.builder()
                .name(name)
                .description(description)
                .build();
        category.setTenantId(tenantId);
        return categoryRepository.save(category);
    }

    @Transactional
    public WorkerCategory updateCategory(UUID id, String name, String description, UUID tenantId) {
        WorkerCategory category = getCategoryById(id, tenantId);
        category.setName(name);
        category.setDescription(description);
        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(UUID id, UUID tenantId) {
        WorkerCategory category = getCategoryById(id, tenantId);
        categoryRepository.delete(category);
    }
}
