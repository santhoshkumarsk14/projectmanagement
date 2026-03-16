package com.construction.erp.worker.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.budget.service.BudgetService;
import com.construction.erp.worker.repository.WorkerDocumentRepository;
import com.construction.erp.worker.dto.WorkerDeploymentRequest;
import com.construction.erp.worker.dto.WorkerDeploymentResponse;
import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.entity.WorkerDeployment;
import com.construction.erp.worker.repository.WorkerDeploymentRepository;
import com.construction.erp.worker.repository.WorkerRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkerDeploymentService {

        private final WorkerDeploymentRepository deploymentRepository;
        private final WorkerRepository workerRepository;
        private final ProjectRepository projectRepository;
        private final BudgetService budgetService;
        private final WorkerDocumentRepository docRepository;
        private final com.construction.erp.audit.service.AuditService auditService;
        private final ModelMapper modelMapper;

        public List<WorkerDeploymentResponse> getWorkerDeployments(UUID workerId) {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                return deploymentRepository.findByWorkerIdAndTenantId(workerId, tenantId).stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        public List<WorkerDeploymentResponse> getProjectDeployments(UUID projectId) {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                return deploymentRepository.findByProjectIdAndTenantId(projectId, tenantId).stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        @Transactional
        public WorkerDeploymentResponse deployWorker(UUID tenantId, WorkerDeploymentRequest request) {
                // 1. Budget Check
                budgetService.validateBudgetHealth(request.getProjectId(), tenantId);

                // 2. Compliance Check
                if (docRepository
                                .findByWorkerIdAndTenantIdAndExpiryDateBefore(request.getWorkerId(), tenantId,
                                                LocalDate.now())
                                .size() > 0) {
                        throw new IllegalStateException("Worker has expired documents. Cannot deploy.");
                }

                Worker worker = workerRepository.findByIdAndTenantId(request.getWorkerId(), tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id",
                                                request.getWorkerId()));

                Project project = projectRepository
                                .findByIdAndTenantIdAndIsDeletedFalse(request.getProjectId(), tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Project", "id",
                                                request.getProjectId()));

                WorkerDeployment deployment = WorkerDeployment.builder()
                                .worker(worker)
                                .project(project)
                                .roleOnProject(request.getRoleOnProject())
                                .startDate(request.getStartDate())
                                .endDate(request.getEndDate())
                                .billingRateOverride(request.getBillingRateOverride())
                                .costRateOverride(request.getCostRateOverride())
                                .status(request.getStatus())
                                .build();
                deployment.setTenantId(tenantId);

                WorkerDeployment saved = deploymentRepository.save(deployment);
                auditService.logChange("WorkerDeployment", saved.getId().toString(),
                                com.construction.erp.audit.enums.AuditActionType.CREATE, null, saved, "SYSTEM");
                return mapToResponse(saved);
        }

        @Transactional
        public WorkerDeploymentResponse updateDeployment(UUID tenantId, UUID deploymentId,
                        WorkerDeploymentRequest request) {
                WorkerDeployment deployment = deploymentRepository.findById(deploymentId)
                                .filter(d -> d.getTenantId().equals(tenantId))
                                .orElseThrow(() -> new ResourceNotFoundException("WorkerDeployment", "id",
                                                deploymentId));

                deployment.setRoleOnProject(request.getRoleOnProject());
                deployment.setStartDate(request.getStartDate());
                deployment.setEndDate(request.getEndDate());
                deployment.setBillingRateOverride(request.getBillingRateOverride());
                deployment.setCostRateOverride(request.getCostRateOverride());
                deployment.setStatus(request.getStatus());

                return mapToResponse(deploymentRepository.save(deployment));
        }

        private WorkerDeploymentResponse mapToResponse(WorkerDeployment deployment) {
                WorkerDeploymentResponse response = modelMapper.map(deployment, WorkerDeploymentResponse.class);
                response.setWorkerId(deployment.getWorker().getId());
                response.setWorkerName(deployment.getWorker().getFullName());
                response.setProjectId(deployment.getProject().getId());
                response.setProjectName(deployment.getProject().getName());
                return response;
        }
}
