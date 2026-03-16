package com.construction.erp.employee.event;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.event.DomainEvent;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

/**
 * Employee Created Event
 * Published when a new employee is created
 */
@Getter
@Setter
public class EmployeeCreatedEvent extends DomainEvent {

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID employeeId;
    private String employeeName;
    private String email;
    private String department;

    public EmployeeCreatedEvent(UUID tenantId, UUID employeeId, String employeeName, String email, String department) {
        super("EMPLOYEE_CREATED", tenantId);
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.email = email;
        this.department = department;
    }
}
