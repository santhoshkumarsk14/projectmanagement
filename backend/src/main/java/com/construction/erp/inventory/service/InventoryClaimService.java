package com.construction.erp.inventory.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.inventory.entity.InventoryClaim;
import com.construction.erp.inventory.repository.InventoryClaimRepository;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InventoryClaimService {

    private final InventoryClaimRepository claimRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;

    public List<InventoryClaim> getClaimsByTenant(UUID tenantId) {
        return claimRepository.findByTenantIdAndIsDeletedFalse(tenantId);
    }

    public List<InventoryClaim> getClaimsByProject(UUID projectId) {
        return claimRepository.findByProjectIdAndIsDeletedFalse(projectId);
    }

    @Transactional
    public InventoryClaim createClaim(UUID tenantId, UUID projectId, UUID requesterId, String items, String notes) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        Employee requester = employeeRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        InventoryClaim claim = InventoryClaim.builder()
                .project(project)
                .requester(requester)
                .items(items)
                .notes(notes)
                .requestDate(LocalDate.now())
                .status(InventoryClaim.ClaimStatus.PENDING)
                .build();
        claim.setTenantId(tenantId);

        return claimRepository.save(claim);
    }

    @Transactional
    public InventoryClaim updateClaimStatus(UUID id, InventoryClaim.ClaimStatus status, UUID approverId) {
        InventoryClaim claim = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory Claim not found"));

        claim.setStatus(status);
        if (status == InventoryClaim.ClaimStatus.APPROVED) {
            claim.setApprovedBy(approverId);
            claim.setApprovedDate(LocalDate.now());
        }

        return claimRepository.save(claim);
    }
}
