package com.construction.erp.worker.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.worker.enums.EmploymentType;
import com.construction.erp.worker.enums.SkillLevel;
import com.construction.erp.worker.enums.WorkerStatus;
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
public class WorkerResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    private String fullName;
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
    private EmploymentType employmentType;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID categoryId;
    private String categoryName;
    private SkillLevel skillLevel;
    private BigDecimal basicPayRate;
    private LocalDate joinDate;
    private WorkerStatus status;
}
