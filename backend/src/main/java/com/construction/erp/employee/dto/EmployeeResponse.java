package com.construction.erp.employee.dto;

import com.construction.erp.employee.entity.EmployeeStatus;
import com.construction.erp.employee.entity.EmploymentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Employee Response DTO
 * Used for returning employee data to clients
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeResponse {

    private String id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phone;
    private String position;
    private String department;
    private BigDecimal salary;
    private LocalDate hireDate;
    private LocalDate terminationDate;
    private String address;
    private String city;
    private String state;
    private String zipCode;
    private String country;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private EmployeeStatus status;
    private EmploymentType employmentType;
    private String skills;
    private String notes;
    private String shift;
    private String projectName;
    private int assignedProjectsCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
