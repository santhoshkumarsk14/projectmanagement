package com.construction.erp.employee.repository;

import com.construction.erp.employee.entity.PerformanceReview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface PerformanceReviewRepository extends JpaRepository<PerformanceReview, UUID> {

    // Find all reviews for an employee
    Page<PerformanceReview> findByEmployeeIdAndTenantIdOrderByReviewDateDesc(
            UUID employeeId, UUID tenantId, Pageable pageable);

    // Find reviews by reviewer
    Page<PerformanceReview> findByReviewerIdAndTenantIdOrderByReviewDateDesc(
            UUID reviewerId, UUID tenantId, Pageable pageable);

    // Find reviews by status
    Page<PerformanceReview> findByStatusAndTenantId(
            PerformanceReview.ReviewStatus status, UUID tenantId, Pageable pageable);

    // Find reviews by type
    Page<PerformanceReview> findByReviewTypeAndTenantId(
            PerformanceReview.ReviewType reviewType, UUID tenantId, Pageable pageable);

    // Find latest review for an employee
    @Query("SELECT pr FROM PerformanceReview pr WHERE pr.employee.id = :employeeId " +
            "AND pr.tenantId = :tenantId ORDER BY pr.reviewDate DESC LIMIT 1")
    PerformanceReview findLatestReviewByEmployee(@Param("employeeId") UUID employeeId,
            @Param("tenantId") UUID tenantId);

    // Find reviews within date range
    @Query("SELECT pr FROM PerformanceReview pr WHERE pr.tenantId = :tenantId " +
            "AND pr.reviewDate BETWEEN :startDate AND :endDate")
    List<PerformanceReview> findReviewsInDateRange(@Param("tenantId") UUID tenantId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Get average rating for an employee
    @Query("SELECT AVG(pr.overallRating) FROM PerformanceReview pr " +
            "WHERE pr.employee.id = :employeeId AND pr.tenantId = :tenantId " +
            "AND pr.status = 'COMPLETED'")
    Double getAverageRatingByEmployee(@Param("employeeId") UUID employeeId,
            @Param("tenantId") UUID tenantId);

    // Count reviews by employee
    long countByEmployeeIdAndTenantId(UUID employeeId, UUID tenantId);

    // Find all by tenant
    Page<PerformanceReview> findByTenantId(UUID tenantId, Pageable pageable);
}
