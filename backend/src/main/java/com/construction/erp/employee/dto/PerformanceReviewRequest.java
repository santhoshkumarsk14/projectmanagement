package com.construction.erp.employee.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.employee.entity.PerformanceReview;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PerformanceReviewRequest {

    @NotNull(message = "Employee ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID employeeId;

    @NotNull(message = "Review period start date is required")
    private LocalDate reviewPeriodStart;

    @NotNull(message = "Review period end date is required")
    private LocalDate reviewPeriodEnd;

    @NotNull(message = "Review date is required")
    private LocalDate reviewDate;

    private PerformanceReview.ReviewType reviewType;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer technicalSkillsRating;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer communicationRating;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer teamworkRating;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer leadershipRating;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer punctualityRating;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer overallRating;

    @Size(max = 2000, message = "Strengths must not exceed 2000 characters")
    private String strengths;

    @Size(max = 2000, message = "Areas for improvement must not exceed 2000 characters")
    private String areasForImprovement;

    @Size(max = 2000, message = "Achievements must not exceed 2000 characters")
    private String achievements;

    @Size(max = 2000, message = "Goals must not exceed 2000 characters")
    private String goals;

    @Size(max = 2000, message = "Reviewer comments must not exceed 2000 characters")
    private String reviewerComments;

    @Size(max = 2000, message = "Employee comments must not exceed 2000 characters")
    private String employeeComments;

    private PerformanceReview.ReviewStatus status;
}
