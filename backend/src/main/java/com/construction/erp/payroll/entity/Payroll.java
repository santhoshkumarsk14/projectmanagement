package com.construction.erp.payroll.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.employee.entity.Employee;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "payrolls", indexes = {
        @Index(name = "idx_payroll_employee", columnList = "employee_id"),
        @Index(name = "idx_payroll_period", columnList = "period")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payroll extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Column(nullable = false)
    private LocalDate period; // First day of the month

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal baseSalary;

    @Column
    private Double otHours;

    @Column(precision = 10, scale = 2)
    private BigDecimal otRate;

    @Column(precision = 10, scale = 2)
    private BigDecimal otPay;

    @Column(precision = 10, scale = 2)
    private BigDecimal allowances;

    @Column(precision = 10, scale = 2)
    private BigDecimal deductions; // includes CPF employee share

    @Column(precision = 10, scale = 2)
    private BigDecimal employerCpf;

    @Column(precision = 10, scale = 2)
    private BigDecimal levy;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal netPay;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PayrollStatus status;

    public enum PayrollStatus {
        PENDING,
        PROCESSED,
        PAID
    }
}
