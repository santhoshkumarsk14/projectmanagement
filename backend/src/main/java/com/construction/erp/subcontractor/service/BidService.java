package com.construction.erp.subcontractor.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.subcontractor.dto.BidRequest;
import com.construction.erp.subcontractor.dto.BidResponse;
import com.construction.erp.subcontractor.entity.Bid;
import com.construction.erp.subcontractor.entity.Subcontractor;
import com.construction.erp.subcontractor.enums.BidStatus;
import com.construction.erp.subcontractor.repository.BidRepository;
import com.construction.erp.subcontractor.repository.SubcontractorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for Bid management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class BidService {

    private final BidRepository bidRepository;
    private final SubcontractorRepository subcontractorRepository;
    private final ProjectRepository projectRepository;

    /**
     * Creates a new bid linked to subcontractor and project
     */
    public BidResponse createBid(BidRequest request, UUID tenantId) {
        log.info("Creating new bid for tenant: {}", tenantId);

        Subcontractor subcontractor = subcontractorRepository.findById(request.getSubcontractorId())
                .orElseThrow(() -> new ResourceNotFoundException("Subcontractor", "id", request.getSubcontractorId()));

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(
                request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        Bid bid = Bid.builder()
                .subcontractor(subcontractor)
                .project(project)
                .title(request.getTitle())
                .description(request.getDescription())
                .amount(request.getAmount())
                .submissionDate(request.getSubmissionDate())
                .validUntil(request.getValidUntil())
                .status(request.getStatus())
                .remarks(request.getRemarks())
                .build();
        bid.setTenantId(tenantId);

        Bid savedBid = bidRepository.save(bid);
        log.info("Bid created with ID: {}", savedBid.getId());

        return mapToResponse(savedBid);
    }

    /**
     * Gets a bid by ID with tenant isolation
     */
    @Transactional(readOnly = true)
    public BidResponse getBidById(UUID id, UUID tenantId) {
        log.info("Fetching bid by ID: {} for tenant: {}", id, tenantId);

        Bid bid = bidRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bid", "id", id));

        if (!bid.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("Bid", "id", id);
        }

        return mapToResponse(bid);
    }

    /**
     * Gets all bids for tenant
     */
    @Transactional(readOnly = true)
    public List<BidResponse> getAllBids(UUID tenantId) {
        log.info("Fetching all bids for tenant: {}", tenantId);

        return bidRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets bids for a specific project
     */
    @Transactional(readOnly = true)
    public List<BidResponse> getBidsByProject(UUID projectId, UUID tenantId) {
        log.info("Fetching bids for project: {} and tenant: {}", projectId, tenantId);

        return bidRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets bids from a subcontractor
     */
    @Transactional(readOnly = true)
    public List<BidResponse> getBidsBySubcontractor(UUID subcontractorId, UUID tenantId) {
        log.info("Fetching bids for subcontractor: {} and tenant: {}", subcontractorId, tenantId);

        return bidRepository.findBySubcontractorIdAndTenantIdAndIsDeletedFalse(subcontractorId, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Updates bid status
     */
    public BidResponse updateBidStatus(UUID id, BidStatus status, UUID tenantId) {
        log.info("Updating bid status for ID: {} to {} in tenant: {}", id, status, tenantId);

        Bid bid = bidRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bid", "id", id));

        if (!bid.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("Bid", "id", id);
        }

        bid.setStatus(status);
        Bid updatedBid = bidRepository.save(bid);

        return mapToResponse(updatedBid);
    }

    /**
     * Accepts a bid (sets status to ACCEPTED)
     */
    public BidResponse acceptBid(UUID id, UUID tenantId) {
        log.info("Accepting bid with ID: {} in tenant: {}", id, tenantId);
        return updateBidStatus(id, BidStatus.ACCEPTED, tenantId);
    }

    /**
     * Rejects a bid (sets status to REJECTED)
     */
    public BidResponse rejectBid(UUID id, UUID tenantId) {
        log.info("Rejecting bid with ID: {} in tenant: {}", id, tenantId);
        return updateBidStatus(id, BidStatus.REJECTED, tenantId);
    }

    /**
     * Soft deletes a bid
     */
    public void deleteBid(UUID id, UUID tenantId) {
        log.info("Soft deleting bid with ID: {} in tenant: {}", id, tenantId);

        Bid bid = bidRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bid", "id", id));

        if (!bid.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("Bid", "id", id);
        }

        bid.setIsDeleted(true);
        bidRepository.save(bid);
        log.info("Bid with ID: {} has been soft deleted", id);
    }

    /**
     * Maps Bid entity to BidResponse DTO
     */
    private BidResponse mapToResponse(Bid bid) {
        return BidResponse.builder()
                .id(bid.getId())
                .subcontractorId(bid.getSubcontractor() != null ? bid.getSubcontractor().getId() : null)
                .subcontractorName(bid.getSubcontractor() != null ? bid.getSubcontractor().getName() : null)
                .subcontractorTrade(bid.getSubcontractor() != null ? bid.getSubcontractor().getTrade() : null)
                .projectId(bid.getProject() != null ? bid.getProject().getId() : null)
                .projectName(bid.getProject() != null ? bid.getProject().getName() : null)
                .title(bid.getTitle())
                .description(bid.getDescription())
                .amount(bid.getAmount())
                .submissionDate(bid.getSubmissionDate())
                .validUntil(bid.getValidUntil())
                .status(bid.getStatus())
                .remarks(bid.getRemarks())
                .createdAt(bid.getCreatedAt())
                .updatedAt(bid.getUpdatedAt())
                .build();
    }
}
