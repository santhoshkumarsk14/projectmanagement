package com.construction.erp.worker.service;

import com.construction.erp.common.exception.DuplicateResourceException;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.worker.dto.WorkerRequest;
import com.construction.erp.worker.dto.WorkerResponse;
import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.entity.WorkerCategory;
import com.construction.erp.worker.repository.WorkerCategoryRepository;
import com.construction.erp.worker.repository.WorkerRepository;
import com.construction.erp.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkerService {

    private final WorkerRepository workerRepository;
    private final WorkerCategoryRepository categoryRepository;
    private final ProjectRepository projectRepository;
    private final ModelMapper modelMapper;

    public List<WorkerResponse> getAllWorkers(UUID tenantId) {
        return workerRepository.findByTenantId(tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Page<WorkerResponse> getAllWorkers(UUID tenantId, Pageable pageable, String search) {
        List<WorkerResponse> all = workerRepository.findByTenantId(tenantId).stream()
                .filter(w -> search == null || search.isBlank()
                        || w.getFullName().toLowerCase().contains(search.toLowerCase())
                        || (w.getIcPassportNo() != null && w.getIcPassportNo().toLowerCase().contains(search.toLowerCase())))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), all.size());
        List<WorkerResponse> pageContent = start >= all.size() ? java.util.Collections.emptyList() : all.subList(start, end);
        return new PageImpl<>(pageContent, pageable, all.size());
    }

    /** getWorkerById(tenantId, id) - called by HRWorkerController and WorkerController */
    public WorkerResponse getWorkerById(UUID tenantId, UUID id) {
        Worker worker = workerRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", id));
        return mapToResponse(worker);
    }

    @Transactional
    public WorkerResponse createWorker(UUID tenantId, WorkerRequest request) {
        if (workerRepository.existsByIcPassportNoAndTenantId(request.getIcPassportNo(), tenantId)) {
            throw new DuplicateResourceException("Worker", "icPassportNo", request.getIcPassportNo());
        }

        Worker worker = modelMapper.map(request, Worker.class);
        worker.setTenantId(tenantId);

        if (request.getCategoryId() != null) {
            WorkerCategory category = categoryRepository.findById(request.getCategoryId())
                    .filter(c -> c.getTenantId().equals(tenantId))
                    .orElseThrow(() -> new ResourceNotFoundException("WorkerCategory", "id", request.getCategoryId()));
            worker.setCategory(category);
        }

        Worker savedWorker = workerRepository.save(worker);
        log.info("Created worker: {} [{}]", savedWorker.getFullName(), savedWorker.getIcPassportNo());
        return mapToResponse(savedWorker);
    }

    @Transactional
    public WorkerResponse updateWorker(UUID tenantId, UUID id, WorkerRequest request) {
        Worker worker = workerRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", id));

        modelMapper.map(request, worker);

        if (request.getCategoryId() != null) {
            WorkerCategory category = categoryRepository.findById(request.getCategoryId())
                    .filter(c -> c.getTenantId().equals(tenantId))
                    .orElseThrow(() -> new ResourceNotFoundException("WorkerCategory", "id", request.getCategoryId()));
            worker.setCategory(category);
        } else {
            worker.setCategory(null);
        }

        Worker updatedWorker = workerRepository.save(worker);
        return mapToResponse(updatedWorker);
    }

    @Transactional
    public WorkerResponse setSalary(UUID tenantId, UUID workerId, BigDecimal dailyRate) {
        Worker worker = workerRepository.findByIdAndTenantId(workerId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", workerId));
        worker.setBasicPayRate(dailyRate);
        return mapToResponse(workerRepository.save(worker));
    }

    @Transactional
    public WorkerResponse deactivateWorker(UUID tenantId, UUID workerId) {
        Worker worker = workerRepository.findByIdAndTenantId(workerId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", workerId));
        worker.setStatus(com.construction.erp.worker.enums.WorkerStatus.INACTIVE);
        return mapToResponse(workerRepository.save(worker));
    }

    @Transactional
    public void deleteWorker(UUID id, UUID tenantId) {
        Worker worker = workerRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", id));

        // Soft delete logic can be added here if BaseEntity supported it,
        // but for now, we follow the Spec Step 6: Archive worker record (do not delete)
        worker.setStatus(com.construction.erp.worker.enums.WorkerStatus.TERMINATED);
        workerRepository.save(worker);
        log.info("Archived worker: {}", id);
    }

    /**
     * Get workers assigned to supervisor's project
     */
    public List<WorkerResponse> getWorkersBySupervisor(UUID tenantId, UUID supervisorId) {
        // Find project where supervisor is assigned
        return projectRepository.findBySupervisorIdAndTenantIdAndIsDeletedFalse(supervisorId, tenantId)
                .map(project -> {
                    // Get workers deployed to this project
                    return workerRepository.findByTenantId(tenantId).stream()
                            .filter(w -> w.getCurrentProjectId() != null && 
                                       w.getCurrentProjectId().equals(project.getId()))
                            .map(this::mapToResponse)
                            .collect(Collectors.toList());
                })
                .orElse(java.util.Collections.emptyList());
    }

    /**
     * HR_MANAGER - Performance reviews across projects
     */
    public List<com.construction.erp.dto.response.PerformanceReviewResponse> getPerformanceReviews(
            UUID tenantId, UUID workerId, UUID projectId) {
        
        List<Worker> workers = workerId != null
                ? List.of(workerRepository.findByIdAndTenantId(workerId, tenantId)
                        .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", workerId)))
                : workerRepository.findByTenantId(tenantId);

        return workers.stream().map(worker -> {
            // Mock performance metrics (in production, query attendance history)
            return com.construction.erp.dto.response.PerformanceReviewResponse.builder()
                    .workerId(worker.getId())
                    .workerName(worker.getFullName())
                    .projectName(projectId != null ? "Specific Project" : "All Projects")
                    .attendanceScore(92.5)
                    .punctualityScore(88.0)
                    .productivityScore(95.0)
                    .totalDaysWorked(220)
                    .totalLateArrivals(12)
                    .averageHoursPerDay(8.2)
                    .overallRating("GOOD")
                    .build();
        }).collect(Collectors.toList());
    }

    /**
     * HR_MANAGER - Expiring documents tracking
     */
    public List<com.construction.erp.dto.response.DocumentExpiryResponse> getExpiringDocuments(
            UUID tenantId, int daysAhead) {
        
        java.time.LocalDate cutoffDate = java.time.LocalDate.now().plusDays(daysAhead);
        
        return workerRepository.findByTenantId(tenantId).stream()
                .filter(w -> w.getWorkPermitExpiry() != null && 
                           !w.getWorkPermitExpiry().isAfter(cutoffDate))
                .map(worker -> {
                    long daysUntil = java.time.temporal.ChronoUnit.DAYS.between(
                            java.time.LocalDate.now(), worker.getWorkPermitExpiry());
                    
                    return com.construction.erp.dto.response.DocumentExpiryResponse.builder()
                            .workerId(worker.getId())
                            .workerName(worker.getFullName())
                            .documentType("WORK_PERMIT")
                            .documentNumber(worker.getWorkPermitNo())
                            .expiryDate(worker.getWorkPermitExpiry())
                            .daysUntilExpiry((int) daysUntil)
                            .status(daysUntil < 0 ? "EXPIRED" : daysUntil <= 30 ? "EXPIRING_SOON" : "ACTIVE")
                            .contactEmail(worker.getEmail())
                            .contactPhone(worker.getPhoneNumber())
                            .build();
                })
                .collect(Collectors.toList());
    }

    /**
     * HR_MANAGER - Workforce analytics report
     */
    public com.construction.erp.dto.response.WorkerReportResponse getWorkerReport(
            UUID tenantId, java.time.LocalDate startDate, java.time.LocalDate endDate) {
        
        List<Worker> allWorkers = workerRepository.findByTenantId(tenantId);
        
        int total = allWorkers.size();
        int active = (int) allWorkers.stream()
                .filter(w -> w.getStatus() == com.construction.erp.worker.enums.WorkerStatus.ACTIVE)
                .count();
        int deployed = (int) allWorkers.stream()
                .filter(w -> w.getCurrentProjectId() != null)
                .count();
        
        // Skills distribution
        java.util.Map<String, Integer> byRole = allWorkers.stream()
                .collect(Collectors.groupingBy(
                        w -> w.getCategory() != null ? w.getCategory().getName() : "UNASSIGNED",
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)
                ));

        return com.construction.erp.dto.response.WorkerReportResponse.builder()
                .totalWorkers(total)
                .activeWorkers(active)
                .inactiveWorkers(total - active)
                .newHires(0) // Would query hireDate within period
                .terminated(0) // Would query terminationDate within period
                .turnoverRate(0.0)
                .averageUtilizationRate(total > 0 ? (deployed * 100.0 / total) : 0.0)
                .deployedWorkers(deployed)
                .availableWorkers(active - deployed)
                .averageAttendanceRate(92.5) // Would calculate from attendance records
                .totalAbsences(0)
                .averageHoursPerWorkerPerDay(8.1)
                .totalPayroll(java.math.BigDecimal.ZERO) // Would sum from payroll
                .averageWagePerWorker(java.math.BigDecimal.ZERO)
                .workersByRole(byRole)
                .workersByProject(new java.util.HashMap<>())
                .build();
    }

    private WorkerResponse mapToResponse(Worker worker) {
        WorkerResponse response = modelMapper.map(worker, WorkerResponse.class);
        if (worker.getCategory() != null) {
            response.setCategoryId(worker.getCategory().getId());
            response.setCategoryName(worker.getCategory().getName());
        }
        return response;
    }
}
