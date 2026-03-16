package com.construction.erp.billing.service;

import com.construction.erp.billing.dto.AllowanceRequest;
import com.construction.erp.billing.entity.Allowance;
import com.construction.erp.billing.repository.AllowanceRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.repository.WorkerRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AllowanceService {

    private final AllowanceRepository allowanceRepository;
    private final WorkerRepository workerRepository;
    private final ProjectRepository projectRepository;
    private final ModelMapper modelMapper;

    public List<Allowance> getAllAllowances(UUID tenantId) {
        return allowanceRepository.findByTenantId(tenantId);
    }

    @Transactional
    public Allowance createAllowance(UUID tenantId, AllowanceRequest request) {
        Worker worker = workerRepository.findByIdAndTenantId(request.getWorkerId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", request.getWorkerId()));

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        Allowance allowance = modelMapper.map(request, Allowance.class);
        allowance.setWorker(worker);
        allowance.setProject(project);
        allowance.setTenantId(tenantId);

        return allowanceRepository.save(allowance);
    }
}
