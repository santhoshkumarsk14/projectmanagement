package com.construction.erp.employee.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.employee.dto.PerformanceReviewRequest;
import com.construction.erp.employee.dto.PerformanceReviewResponse;
import com.construction.erp.employee.service.PerformanceReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/performance-reviews")
@RequiredArgsConstructor
public class PerformanceReviewController {

    private final PerformanceReviewService performanceReviewService;

    @PostMapping
    @RequireCapability(Capability.EMPLOYEE_UPDATE)
    public ResponseEntity<PerformanceReviewResponse> createReview(
            @Valid @RequestBody PerformanceReviewRequest request) {
        PerformanceReviewResponse response = performanceReviewService.createReview(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_UPDATE)
    public ResponseEntity<PerformanceReviewResponse> updateReview(
            @PathVariable UUID id,
            @Valid @RequestBody PerformanceReviewRequest request) {
        PerformanceReviewResponse response = performanceReviewService.updateReview(id, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<PerformanceReviewResponse> getReviewById(@PathVariable UUID id) {
        PerformanceReviewResponse response = performanceReviewService.getReviewById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<Page<PerformanceReviewResponse>> getReviewsByEmployee(
            @PathVariable UUID employeeId,
            Pageable pageable) {
        Page<PerformanceReviewResponse> response = performanceReviewService
                .getReviewsByEmployee(employeeId, pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}/average-rating")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<Double> getAverageRating(@PathVariable UUID employeeId) {
        Double rating = performanceReviewService.getAverageRating(employeeId);
        return ResponseEntity.ok(rating);
    }

    @GetMapping
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<Page<PerformanceReviewResponse>> getAllReviews(Pageable pageable) {
        Page<PerformanceReviewResponse> response = performanceReviewService.getAllReviews(pageable);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_DELETE)
    public ResponseEntity<Void> deleteReview(@PathVariable UUID id) {
        performanceReviewService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }
}
