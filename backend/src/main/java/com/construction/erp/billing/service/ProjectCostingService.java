package com.construction.erp.billing.service;

import com.construction.erp.attendance.entity.Attendance;
import com.construction.erp.attendance.enums.AttendanceStatus;
import com.construction.erp.attendance.repository.AttendanceRepository;
import com.construction.erp.billing.dto.ProjectProfitabilityResponse;
import com.construction.erp.billing.entity.Allowance;
import com.construction.erp.billing.entity.Billing;
import com.construction.erp.billing.enums.BillingStatus;
import com.construction.erp.billing.repository.AllowanceRepository;
import com.construction.erp.billing.repository.BillingRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.worker.entity.WorkerDeployment;
import com.construction.erp.worker.repository.WorkerDeploymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectCostingService {

        private final ProjectRepository projectRepository;
        private final BillingRepository billingRepository;
        private final AttendanceRepository attendanceRepository;
        private final AllowanceRepository allowanceRepository;
        private final WorkerDeploymentRepository deploymentRepository;

        public ProjectProfitabilityResponse getProjectProfitability(UUID tenantId, UUID projectId) {
                Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(projectId, tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

                // 1. Total Revenue (from confirmed/invoiced billings)
                BigDecimal totalRevenue = billingRepository.findByProjectIdAndTenantId(projectId, tenantId).stream()
                                .filter(b -> b.getStatus() == BillingStatus.CONFIRMED
                                                || b.getStatus() == BillingStatus.INVOICED)
                                .map(Billing::getSubtotal)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                // 2. Total Labour Cost (from all approved attendance)
                List<Attendance> attendanceList = attendanceRepository
                                .findByProjectIdAndTenantIdAndAttendanceDateBetween(
                                                projectId, tenantId, project.getStartDate(), java.time.LocalDate.now())
                                .stream()
                                .filter(a -> a.getApprovalStatus() == AttendanceStatus.APPROVED)
                                .collect(Collectors.toList());

                Map<UUID, WorkerDeployment> deploymentMap = deploymentRepository
                                .findByProjectIdAndTenantId(projectId, tenantId)
                                .stream()
                                .collect(Collectors.toMap(d -> d.getWorker().getId(), d -> d, (d1, d2) -> d1));

                BigDecimal totalLabourCost = BigDecimal.ZERO;
                for (Attendance att : attendanceList) {
                        WorkerDeployment dep = deploymentMap.get(att.getWorker().getId());
                        BigDecimal costRate = (dep != null && dep.getCostRateOverride() != null)
                                        ? dep.getCostRateOverride()
                                        : att.getWorker().getBasicPayRate();

                        BigDecimal dailyCost = att.getRegularHours().multiply(costRate).multiply(att.getRegMultiplier())
                                        .add(att.getOtHours().multiply(costRate).multiply(att.getOtMultiplier()));

                        totalLabourCost = totalLabourCost.add(dailyCost);
                }

                // 3. Total Allowance Cost
                BigDecimal totalAllowanceCost = allowanceRepository.findByProjectIdAndAllowanceDateBetween(
                                projectId, project.getStartDate(), java.time.LocalDate.now())
                                .stream()
                                .map(Allowance::getCostAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                BigDecimal totalTotalCost = totalLabourCost.add(totalAllowanceCost);
                BigDecimal grossProfit = totalRevenue.subtract(totalTotalCost);

                BigDecimal marginPct = totalRevenue.compareTo(BigDecimal.ZERO) > 0
                                ? grossProfit.multiply(new BigDecimal("100")).divide(totalRevenue, 2,
                                                RoundingMode.HALF_UP)
                                : BigDecimal.ZERO;

                // Use costBudget or fallback to totalBudget for legacy data
                @SuppressWarnings("deprecation")
                BigDecimal projectBudget = project.getCostBudget() != null ? project.getCostBudget() : project.getTotalBudget();
                BigDecimal budgetUtilPct = projectBudget != null
                                && projectBudget.compareTo(BigDecimal.ZERO) > 0
                                                ? totalTotalCost.multiply(new BigDecimal("100")).divide(
                                                                projectBudget, 2,
                                                                RoundingMode.HALF_UP)
                                                : BigDecimal.ZERO;

                return ProjectProfitabilityResponse.builder()
                                .totalRevenue(totalRevenue)
                                .totalLabourCost(totalLabourCost)
                                .totalAllowanceCost(totalAllowanceCost)
                                .grossProfit(grossProfit)
                                .marginPercentage(marginPct)
                                .budgetUtilisation(budgetUtilPct)
                                .plannedBudget(projectBudget)
                                .build();
        }
}
