package com.construction.erp.employee.entity;

import com.construction.erp.auth.entity.User;
import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

/**
 * Employee Entity
 * Represents an employee in the organization
 */
@Entity
@Table(name = "employees", indexes = {
        @Index(name = "idx_employee_tenant", columnList = "tenant_id"),
        @Index(name = "idx_employee_email", columnList = "email"),
        @Index(name = "idx_employee_status", columnList = "status"),
        @Index(name = "idx_employee_department", columnList = "department")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", columnDefinition = "CHAR(36)")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id", columnDefinition = "CHAR(36)")
    private Employee manager;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(nullable = false)
    private String position;

    @Column(nullable = false)
    private String department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", columnDefinition = "CHAR(36)")
    private com.construction.erp.organization.entity.Company company;

    @Column(precision = 10, scale = 2)
    private BigDecimal salary;

    @Column(nullable = false)
    private LocalDate hireDate;

    private LocalDate terminationDate;

    @Column(length = 500)
    private String address;

    private String city;

    private String state;

    private String zipCode;

    private String country;

    @Column(length = 50)
    private String emergencyContactName;

    @Column(length = 20)
    private String emergencyContactPhone;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private EmployeeStatus status = EmployeeStatus.ACTIVE;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(length = 20, columnDefinition = "VARCHAR(20)")
    private EmploymentType employmentType = EmploymentType.FULL_TIME;

    @Column(length = 20)
    private String shift;

    @Column(length = 1000)
    private String skills;

    @Column(length = 2000)
    private String notes;

    // Many-to-Many relationship with Projects
    @ManyToMany(mappedBy = "assignedEmployees")
    private Set<Project> assignedProjects;

    /**
     * Get full name
     */
    public String getFullName() {
        return firstName + " " + lastName;
    }

    /**
     * Check if employee is active
     */
    public boolean isActive() {
        return status == EmployeeStatus.ACTIVE;
    }
}
