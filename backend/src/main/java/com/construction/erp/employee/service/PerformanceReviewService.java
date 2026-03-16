package com.construction.erp.employee.service;

import com.construction.erp.common.exception.OperationFailedException;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.exception.UnauthorizedException;
import com.construction.erp.employee.dto.PerformanceReviewRequest;
import com.construction.erp.employee.dto.PerformanceReviewResponse;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.entity.PerformanceReview;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.employee.repository.PerformanceReviewRepository;
import com.construction.erp.security.TenantContext;
import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PerformanceReviewService {

    private final PerformanceReviewRepository performanceReviewRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    @Transactional
    public PerformanceReviewResponse createReview(PerformanceReviewRequest request) {
        UUID tenantId = TenantContext.getCurrentTenant();
        UUID reviewerId = getCurrentUserId();
        log.info("Creating performance review for employee {} by reviewer {} for tenant {}",
                request.getEmployeeId(), reviewerId, tenantId);

        Employee employee = employeeRepository.findByIdAndTenantId(request.getEmployeeId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", request.getEmployeeId()));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", reviewerId));

        PerformanceReview review = PerformanceReview.builder()
                .employee(employee)
                .reviewer(reviewer)
                .reviewPeriodStart(request.getReviewPeriodStart())
                .reviewPeriodEnd(request.getReviewPeriodEnd())
                .reviewDate(request.getReviewDate())
                .reviewType(request.getReviewType())
                .technicalSkillsRating(request.getTechnicalSkillsRating())
                .communicationRating(request.getCommunicationRating())
                .teamworkRating(request.getTeamworkRating())
                .leadershipRating(request.getLeadershipRating())
                .punctualityRating(request.getPunctualityRating())
                .overallRating(request.getOverallRating())
                .strengths(request.getStrengths())
                .areasForImprovement(request.getAreasForImprovement())
                .achievements(request.getAchievements())
                .goals(request.getGoals())
                .reviewerComments(request.getReviewerComments())
                .employeeComments(request.getEmployeeComments())
                .status(request.getStatus())
                .tenantId(tenantId)
                .build();

        review = performanceReviewRepository.save(review);
        log.info("Performance review created successfully with ID: {}", review.getId());

        return mapToResponse(review);
    }

    @Transactional
    public PerformanceReviewResponse updateReview(UUID id, PerformanceReviewRequest request) {
        UUID tenantId = TenantContext.getCurrentTenant();
        log.info("Updating performance review {} for tenant {}", id, tenantId);

        PerformanceReview review = performanceReviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PerformanceReview", "id", id));

        if (!review.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Unauthorized access to review");
        }

        review.setReviewPeriodStart(request.getReviewPeriodStart());
        review.setReviewPeriodEnd(request.getReviewPeriodEnd());
        review.setReviewDate(request.getReviewDate());
        review.setReviewType(request.getReviewType());
        review.setTechnicalSkillsRating(request.getTechnicalSkillsRating());
        review.setCommunicationRating(request.getCommunicationRating());
        review.setTeamworkRating(request.getTeamworkRating());
        review.setLeadershipRating(request.getLeadershipRating());
        review.setPunctualityRating(request.getPunctualityRating());
        review.setOverallRating(request.getOverallRating());
        review.setStrengths(request.getStrengths());
        review.setAreasForImprovement(request.getAreasForImprovement());
        review.setAchievements(request.getAchievements());
        review.setGoals(request.getGoals());
        review.setReviewerComments(request.getReviewerComments());
        review.setEmployeeComments(request.getEmployeeComments());
        review.setStatus(request.getStatus());

        review = performanceReviewRepository.save(review);
        log.info("Performance review updated successfully");

        return mapToResponse(review);
    }

    @Transactional(readOnly = true)
    public PerformanceReviewResponse getReviewById(UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        PerformanceReview review = performanceReviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PerformanceReview", "id", id));

        if (!review.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Unauthorized access to review");
        }

        return mapToResponse(review);
    }

    @Transactional(readOnly = true)
    public Page<PerformanceReviewResponse> getReviewsByEmployee(UUID employeeId, Pageable pageable) {
        UUID tenantId = TenantContext.getCurrentTenant();
        Page<PerformanceReview> reviews = performanceReviewRepository
                .findByEmployeeIdAndTenantIdOrderByReviewDateDesc(employeeId, tenantId, pageable);
        return reviews.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<PerformanceReviewResponse> getAllReviews(Pageable pageable) {
        UUID tenantId = TenantContext.getCurrentTenant();
        Page<PerformanceReview> reviews = performanceReviewRepository
                .findByTenantId(tenantId, pageable);
        return reviews.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Double getAverageRating(UUID employeeId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return performanceReviewRepository.getAverageRatingByEmployee(employeeId, tenantId);
    }

    @Transactional
    public void deleteReview(UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        log.info("Deleting performance review {} for tenant {}", id, tenantId);

        PerformanceReview review = performanceReviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PerformanceReview", "id", id));

        if (!review.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Unauthorized access to review");
        }

        performanceReviewRepository.delete(review);
        log.info("Performance review deleted successfully");
    }

    private UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof User) {
            return ((User) authentication.getPrincipal()).getId();
        }
        throw new OperationFailedException("getCurrentUserId", "Unable to get current authenticated user");
    }

    private PerformanceReviewResponse mapToResponse(PerformanceReview review) {
        return PerformanceReviewResponse.builder()
                .id(review.getId())
                .employeeId(review.getEmployee().getId())
                .employeeName(review.getEmployee().getFirstName() + " " + review.getEmployee().getLastName())
                .reviewerId(review.getReviewer().getId())
                .reviewerName(review.getReviewer().getFirstName() + " " + review.getReviewer().getLastName())
                .reviewPeriodStart(review.getReviewPeriodStart())
                .reviewPeriodEnd(review.getReviewPeriodEnd())
                .reviewDate(review.getReviewDate())
                .reviewType(review.getReviewType())
                .technicalSkillsRating(review.getTechnicalSkillsRating())
                .communicationRating(review.getCommunicationRating())
                .teamworkRating(review.getTeamworkRating())
                .leadershipRating(review.getLeadershipRating())
                .punctualityRating(review.getPunctualityRating())
                .overallRating(review.getOverallRating())
                .averageRating(review.getAverageRating())
                .strengths(review.getStrengths())
                .areasForImprovement(review.getAreasForImprovement())
                .achievements(review.getAchievements())
                .goals(review.getGoals())
                .reviewerComments(review.getReviewerComments())
                .employeeComments(review.getEmployeeComments())
                .status(review.getStatus())
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
    }
}
