package com.construction.erp.employee.service;

import com.construction.erp.audit.annotation.Auditable;
import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.employee.entity.LeaveApproval;
import com.construction.erp.employee.entity.LeaveRequest;
import com.construction.erp.employee.event.LeaveRequestedEvent;
import com.construction.erp.employee.repository.LeaveApprovalRepository;
import com.construction.erp.employee.repository.LeaveRequestRepository;
import com.construction.erp.worker.enums.LeaveStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service to manage Leave Workflow transitions and audit logs
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveWorkflowService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveApprovalRepository leaveApprovalRepository;
    private final ApplicationEventPublisher eventPublisher;

    /**
     * Submit a leave request and trigger the workflow
     */
    @Transactional
    @Auditable(action = AuditActionType.CREATE, entity = "LeaveRequest")
    public void submitRequest(LeaveRequest request) {
        log.info("Submitting leave request for employee: {}", request.getEmployee().getFullName());

        request.setStatus(LeaveStatus.PENDING);
        leaveRequestRepository.save(request);

        // Fire event for notifications and async processing
        eventPublisher.publishEvent(new LeaveRequestedEvent(this, request));
    }

    /**
     * Process an approval/rejection action
     */
    @Transactional
    @Auditable(action = AuditActionType.UPDATE, entity = "LeaveRequest")
    public void processApproval(LeaveApproval approval) {
        log.info("Processing leave approval for request: {} by user: {}",
                approval.getLeaveRequest().getId(), approval.getApprover().getEmail());

        leaveApprovalRepository.save(approval);

        LeaveRequest request = approval.getLeaveRequest();

        if (approval.getStatus() == LeaveStatus.REJECTED) {
            request.setStatus(LeaveStatus.REJECTED);
            request.setRejectionReason(approval.getComments());
        } else if (approval.getStatus() == LeaveStatus.APPROVED) {
            // For now, single level approval updates the request immediately
            // Multi-level logic would check if all levels are cleared
            request.setStatus(LeaveStatus.APPROVED);
            request.setApprovedBy(approval.getApprover());
            request.setApprovedDate(java.time.LocalDate.now());
        }

        leaveRequestRepository.save(request);
    }
}
