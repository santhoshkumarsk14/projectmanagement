package com.construction.erp.employee.event;

import com.construction.erp.employee.entity.LeaveRequest;
import lombok.Getter;
import org.springframework.context.ApplicationEvent;

/**
 * Event fired when a new leave request is submitted
 */
@Getter
public class LeaveRequestedEvent extends ApplicationEvent {
    private final LeaveRequest leaveRequest;

    public LeaveRequestedEvent(Object source, LeaveRequest leaveRequest) {
        super(source);
        this.leaveRequest = leaveRequest;
    }
}
