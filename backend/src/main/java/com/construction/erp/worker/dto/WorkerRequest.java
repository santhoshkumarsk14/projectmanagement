package com.construction.erp.worker.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.worker.enums.EmploymentType;
import com.construction.erp.worker.enums.SkillLevel;
import com.construction.erp.worker.enums.WorkerStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkerRequest {
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "IC/Passport number is required")
    private String icPassportNo;

    private String nationality;
    private LocalDate dateOfBirth;
    private String gender;
    private String phone;
    private String email;
    private String address;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String bankName;
    private String bankAccountNo;

    @NotNull(message = "Employment type is required")
    private EmploymentType employmentType;

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID categoryId;

    @NotNull(message = "Skill level is required")
    private SkillLevel skillLevel;

    private BigDecimal basicPayRate;
    private LocalDate joinDate;

    @NotNull(message = "Status is required")
    private WorkerStatus status;
}
