package com.construction.erp.employee.event;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.event.DomainEvent;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

/**
 * Employee Updated Event
 * Published when an employee is updated
 */
@Getter
@Setter
public class EmployeeUpdatedEvent extends DomainEvent {

    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID employeeId;
    private String employeeName;
    private String updatedFields;

    public EmployeeUpdatedEvent(UUID tenantId, UUID employeeId, String employeeName, String updatedFields) {
        super("EMPLOYEE_UPDATED", tenantId);
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.updatedFields = updatedFields;
    }
}
