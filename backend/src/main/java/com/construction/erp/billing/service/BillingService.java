package com.construction.erp.billing.service;

import com.construction.erp.attendance.entity.Attendance;
import com.construction.erp.attendance.enums.AttendanceStatus;
import com.construction.erp.attendance.repository.AttendanceRepository;
import com.construction.erp.billing.dto.BillingRequest;
import com.construction.erp.billing.dto.BillingResponse;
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
import com.construction.erp.billing.entity.BillingDetail;
// import com.construction.erp.billing.entity.BillingPeriodLock;
import com.construction.erp.billing.repository.BillingDetailRepository;
import com.construction.erp.billing.repository.BillingPeriodLockRepository;
import com.construction.erp.audit.service.AuditService;
import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.settings.service.SettingsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor

@Slf4j
public class BillingService {

        private final BillingRepository billingRepository;
        private final AttendanceRepository attendanceRepository;
        private final AllowanceRepository allowanceRepository;
        private final ProjectRepository projectRepository;
        private final BillingDetailRepository billingDetailRepository;
        private final BillingPeriodLockRepository billingPeriodLockRepository;
        private final WorkerDeploymentRepository deploymentRepository;
        private final AuditService auditService;
        private final SettingsService settingsService;
        private final ModelMapper modelMapper;

        @Transactional
        public BillingResponse generateBilling(UUID tenantId, UUID userId, BillingRequest request) {
                Project project = projectRepository
                                .findByIdAndTenantIdAndIsDeletedFalse(request.getProjectId(), tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Project", "id",
                                                request.getProjectId()));

                // 0. Check for lock
                if (billingPeriodLockRepository.isDateLocked(project.getId(), request.getPeriodStart()) ||
                                billingPeriodLockRepository.isDateLocked(project.getId(), request.getPeriodEnd())) {
                        throw new IllegalStateException("Billing period is locked for this project.");
                }

                // 1. Fetch all approved attendance records for the period
                List<Attendance> attendanceList = attendanceRepository
                                .findByProjectIdAndTenantIdAndAttendanceDateBetween(
                                                project.getId(), tenantId, request.getPeriodStart(),
                                                request.getPeriodEnd())
                                .stream()
                                .filter(a -> a.getApprovalStatus() == AttendanceStatus.APPROVED)
                                .collect(Collectors.toList());

                // 2. Fetch all billable allowances
                List<Allowance> allowances = allowanceRepository.findByProjectIdAndAllowanceDateBetween(
                                project.getId(), request.getPeriodStart(), request.getPeriodEnd())
                                .stream()
                                .filter(Allowance::isBillable)
                                .collect(Collectors.toList());

                // 3. Pre-fetch billing rates from deployments for this project
                Map<UUID, WorkerDeployment> deploymentMap = deploymentRepository
                                .findByProjectIdAndTenantId(project.getId(), tenantId)
                                .stream()
                                .collect(Collectors.toMap(d -> d.getWorker().getId(), d -> d, (d1, d2) -> d1));

                BigDecimal totalRegHours = BigDecimal.ZERO;
                BigDecimal totalOtHours = BigDecimal.ZERO;
                BigDecimal labourBilling = BigDecimal.ZERO;

                List<BillingDetail> billingDetails = new ArrayList<>();

                for (Attendance att : attendanceList) {
                        totalRegHours = totalRegHours.add(att.getRegularHours());
                        totalOtHours = totalOtHours.add(att.getOtHours());

                        WorkerDeployment dep = deploymentMap.get(att.getWorker().getId());
                        // Use override rate from deployment, else fall back to master rate or contract
                        // rate
                        BigDecimal baseBillingRate = (dep != null && dep.getBillingRateOverride() != null)
                                        ? dep.getBillingRateOverride()
                                        : (project.getContract() != null ? project.getContract().getBasicRate()
                                                        : BigDecimal.ZERO);

                        BigDecimal regBill = att.getRegularHours().multiply(baseBillingRate)
                                        .multiply(att.getRegMultiplier());
                        BigDecimal otBill = att.getOtHours().multiply(baseBillingRate).multiply(att.getOtMultiplier());
                        BigDecimal lineTotal = regBill.add(otBill);

                        labourBilling = labourBilling.add(lineTotal);

                        // Create BillingDetail snapshot
                        BillingDetail detail = BillingDetail.builder()
                                        .worker(att.getWorker())
                                        .regularHours(att.getRegularHours())
                                        .otHours(att.getOtHours())
                                        .billingRateSnapshot(baseBillingRate)
                                        .otMultiplierSnapshot(att.getOtMultiplier()) // Assuming regMultiplier is always
                                                                                     // 1.0 or captured similarly
                                        .allowanceSnapshot(BigDecimal.ZERO)
                                        .totalAmount(lineTotal)
                                        .build();
                        detail.setTenantId(tenantId);
                        billingDetails.add(detail);
                }

                BigDecimal allowanceBilling = allowances.stream()
                                .map(Allowance::getBillingAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                BigDecimal subtotal = labourBilling.add(allowanceBilling);
                Double configuredTaxRate = settingsService.getTaxSettings().getTaxRate();
                BigDecimal taxRate = configuredTaxRate != null ? BigDecimal.valueOf(configuredTaxRate / 100.0)
                                : BigDecimal.ZERO;
                BigDecimal taxAmount = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
                BigDecimal grandTotal = subtotal.add(taxAmount);

                Billing billing = Billing.builder()
                                .project(project)
                                .periodStart(request.getPeriodStart())
                                .periodEnd(request.getPeriodEnd())
                                .totalRegularHours(totalRegHours)
                                .totalOtHours(totalOtHours)
                                .totalLabourBilling(labourBilling)
                                .totalAllowanceBilling(allowanceBilling)
                                .subtotal(subtotal)
                                .taxRate(taxRate)
                                .taxAmount(taxAmount)
                                .grandTotal(grandTotal)
                                .status(BillingStatus.DRAFT)
                                .generatedBy(userId)
                                .build();
                billing.setTenantId(tenantId);

                Billing savedBilling = billingRepository.save(billing);

                // Link and save details
                billingDetails.forEach(d -> d.setBilling(savedBilling));
                billingDetailRepository.saveAll(billingDetails);

                // Audit
                auditService.logChange("Billing", savedBilling.getId().toString(), AuditActionType.CREATE, null,
                                savedBilling, userId.toString());

                return mapToResponse(savedBilling);
        }

        public List<BillingResponse> getProjectBillings(UUID projectId) {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                return billingRepository.findByProjectIdAndTenantId(projectId, tenantId).stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        private BillingResponse mapToResponse(Billing billing) {
                BillingResponse response = modelMapper.map(billing, BillingResponse.class);
                response.setProjectName(billing.getProject().getName());
                return response;
        }
}
