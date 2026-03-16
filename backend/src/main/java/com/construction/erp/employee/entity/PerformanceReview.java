package com.construction.erp.employee.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "performance_reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PerformanceReview {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @Column(name = "review_period_start", nullable = false)
    private LocalDate reviewPeriodStart;

    @Column(name = "review_period_end", nullable = false)
    private LocalDate reviewPeriodEnd;

    @Column(name = "review_date", nullable = false)
    private LocalDate reviewDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "review_type", length = 30)
    private ReviewType reviewType;

    // Ratings (1-5 scale)
    @Column(name = "technical_skills_rating")
    private Integer technicalSkillsRating;

    @Column(name = "communication_rating")
    private Integer communicationRating;

    @Column(name = "teamwork_rating")
    private Integer teamworkRating;

    @Column(name = "leadership_rating")
    private Integer leadershipRating;

    @Column(name = "punctuality_rating")
    private Integer punctualityRating;

    @Column(name = "overall_rating")
    private Integer overallRating;

    @Column(name = "strengths", columnDefinition = "TEXT")
    private String strengths;

    @Column(name = "areas_for_improvement", columnDefinition = "TEXT")
    private String areasForImprovement;

    @Column(name = "achievements", columnDefinition = "TEXT")
    private String achievements;

    @Column(name = "goals", columnDefinition = "TEXT")
    private String goals;

    @Column(name = "reviewer_comments", columnDefinition = "TEXT")
    private String reviewerComments;

    @Column(name = "employee_comments", columnDefinition = "TEXT")
    private String employeeComments;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    private ReviewStatus status;

    @Column(name = "tenant_id", nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum ReviewType {
        QUARTERLY,
        SEMI_ANNUAL,
        ANNUAL,
        PROBATION,
        PROJECT_END,
        AD_HOC
    }

    public enum ReviewStatus {
        DRAFT,
        SUBMITTED,
        ACKNOWLEDGED,
        COMPLETED
    }

    @PrePersist
    public void prePersist() {
        if (status == null) {
            status = ReviewStatus.DRAFT;
        }
        if (reviewType == null) {
            reviewType = ReviewType.QUARTERLY;
        }
    }

    // Calculate average rating
    public Double getAverageRating() {
        int count = 0;
        int sum = 0;

        if (technicalSkillsRating != null) {
            sum += technicalSkillsRating;
            count++;
        }
        if (communicationRating != null) {
            sum += communicationRating;
            count++;
        }
        if (teamworkRating != null) {
            sum += teamworkRating;
            count++;
        }
        if (leadershipRating != null) {
            sum += leadershipRating;
            count++;
        }
        if (punctualityRating != null) {
            sum += punctualityRating;
            count++;
        }

        return count > 0 ? (double) sum / count : 0.0;
    }
}
