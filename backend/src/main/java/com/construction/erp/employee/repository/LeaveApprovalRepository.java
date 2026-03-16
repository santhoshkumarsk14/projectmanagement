package com.construction.erp.employee.repository;

import com.construction.erp.employee.entity.LeaveApproval;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LeaveApprovalRepository extends JpaRepository<LeaveApproval, UUID> {
    List<LeaveApproval> findByLeaveRequestIdOrderByLevelAsc(UUID leaveRequestId);
}
