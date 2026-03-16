package com.construction.erp.employee.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.employee.entity.PerformanceReview;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PerformanceReviewResponse {

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID employeeId;
    private String employeeName;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID reviewerId;
    private String reviewerName;
    private LocalDate reviewPeriodStart;
    private LocalDate reviewPeriodEnd;
    private LocalDate reviewDate;
    private PerformanceReview.ReviewType reviewType;
    private Integer technicalSkillsRating;
    private Integer communicationRating;
    private Integer teamworkRating;
    private Integer leadershipRating;
    private Integer punctualityRating;
    private Integer overallRating;
    private Double averageRating;
    private String strengths;
    private String areasForImprovement;
    private String achievements;
    private String goals;
    private String reviewerComments;
    private String employeeComments;
    private PerformanceReview.ReviewStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
