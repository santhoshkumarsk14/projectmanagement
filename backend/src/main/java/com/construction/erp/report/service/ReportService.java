package com.construction.erp.report.service;

import com.construction.erp.attendance.entity.Attendance;
import com.construction.erp.attendance.repository.AttendanceRepository;
import com.construction.erp.billing.entity.Billing;
import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.enums.InvoiceStatus;
import com.construction.erp.billing.repository.BillingRepository;
import com.construction.erp.billing.repository.InvoiceRepository;
// import com.construction.erp.budget.repository.BudgetRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.report.dto.*;
import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.entity.WorkerDocument;
import com.construction.erp.worker.enums.DeploymentStatus;
import com.construction.erp.worker.repository.WorkerDeploymentRepository;
import com.construction.erp.worker.repository.WorkerDocumentRepository;
// import com.construction.erp.worker.repository.WorkerRepository;
import com.construction.erp.settings.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

        private final ProjectRepository projectRepository;
        /**
         * Budget-related reports - Planned for v2.0
         * Will include budget vs actual, variance analysis, forecast reports
         */
        // private final BudgetRepository budgetRepository;
        private final InvoiceRepository invoiceRepository;
        private final AttendanceRepository attendanceRepository;
        /**
         * Worker-specific reports - Planned for v2.0
         * Will include worker productivity, attendance trends, document compliance
         */
        // private final WorkerRepository workerRepository;
        private final WorkerDocumentRepository workerDocumentRepository;
        private final BillingRepository billingRepository;
        private final WorkerDeploymentRepository workerDeploymentRepository;
        private final SettingsService settingsService;

        public Map<String, Object> getProjectPerformanceSummary(UUID tenantId) {
                Map<String, Object> summary = new HashMap<>();

                List<Project> allProjects = projectRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                long totalProjects = allProjects.size();
                long activeProjects = allProjects.stream()
                                .filter(p -> "IN_PROGRESS".equals(p.getStatus().name())
                                                || "ACTIVE".equals(p.getStatus().name()))
                                .count();

                summary.put("totalProjects", totalProjects);
                summary.put("activeProjects", activeProjects);
                summary.put("completedProjects", allProjects.stream()
                                .filter(p -> "COMPLETED".equals(p.getStatus().name())).count());

                // Use costBudget (or fallback to totalBudget for legacy data)
                @SuppressWarnings("deprecation")
                BigDecimal totalBudget = allProjects.stream()
                                .map(p -> p.getCostBudget() != null ? p.getCostBudget() : p.getTotalBudget())
                                .reduce(BigDecimal.ZERO, (a, b) -> b != null ? a.add(b) : a);

                BigDecimal totalActual = allProjects.stream()
                                .map(Project::getActualCost)
                                .reduce(BigDecimal.ZERO, (a, b) -> b != null ? a.add(b) : a);

                summary.put("totalBudget", totalBudget);
                summary.put("totalActualCost", totalActual);

                return summary;
        }

        public Map<String, Object> getFinancialSummary(UUID tenantId) {
                Map<String, Object> summary = new HashMap<>();

                BigDecimal totalRevenue = invoiceRepository.getTotalPaidAmount(tenantId);
                if (totalRevenue == null)
                        totalRevenue = BigDecimal.ZERO;

                BigDecimal totalExpenses = projectRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                                .map(Project::getActualCost)
                                .reduce(BigDecimal.ZERO, (a, b) -> b != null ? a.add(b) : a);

                summary.put("revenue", totalRevenue);
                summary.put("expenses", totalExpenses);
                summary.put("netProfit", totalRevenue.subtract(totalExpenses));
                return summary;
        }

        // --- Module 5 Reports ---

        public List<WorkerAttendanceReportResponse> getWorkerAttendanceReport(UUID tenantId, UUID projectId,
                        UUID workerId, LocalDate start, LocalDate end) {
                List<Attendance> records;
                if (projectId != null) {
                        records = attendanceRepository.findByProjectIdAndTenantIdAndAttendanceDateBetween(projectId,
                                        tenantId, start, end);
                } else if (workerId != null) {
                        records = attendanceRepository.findByWorkerIdAndTenantIdAndAttendanceDateBetween(workerId,
                                        tenantId, start, end);
                } else {
                        records = attendanceRepository.findByTenantIdAndAttendanceDateBetween(tenantId, start, end);
                }

                return records.stream().map(r -> WorkerAttendanceReportResponse.builder()
                                .date(r.getAttendanceDate())
                                .workerName(r.getWorker().getFullName())
                                .projectName(r.getProject().getName())
                                .timeIn(r.getTimeIn() != null ? r.getTimeIn().toString() : "N/A")
                                .timeOut(r.getTimeOut() != null ? r.getTimeOut().toString() : "N/A")
                                .regularHours(r.getRegularHours() != null ? r.getRegularHours().doubleValue() : 0.0)
                                .otHours(r.getOtHours() != null ? r.getOtHours().doubleValue() : 0.0)
                                .dayType(r.getDayType().name())
                                .status(r.getApprovalStatus().name())
                                .build()).collect(Collectors.toList());
        }

        public List<OTSummaryReportResponse> getOTSummaryReport(UUID tenantId, UUID projectId, LocalDate start,
                        LocalDate end) {
                List<Attendance> records = projectId != null
                                ? attendanceRepository.findByProjectIdAndTenantIdAndAttendanceDateBetween(projectId,
                                                tenantId, start, end)
                                : attendanceRepository.findByTenantIdAndAttendanceDateBetween(tenantId, start, end);

                // Group by worker
                Map<Worker, List<Attendance>> grouped = records.stream()
                                .collect(Collectors.groupingBy(Attendance::getWorker));

                return grouped.entrySet().stream().map(entry -> {
                        Worker w = entry.getKey();
                        List<Attendance> workerRecords = entry.getValue();
                        BigDecimal weekdayOt = workerRecords.stream()
                                        .filter(r -> "WEEKDAY".equals(r.getDayType().name()))
                                        .map(Attendance::getOtHours).reduce(BigDecimal.ZERO, BigDecimal::add);
                        BigDecimal restDayOt = workerRecords.stream()
                                        .filter(r -> "REST_DAY".equals(r.getDayType().name()))
                                        .map(Attendance::getOtHours).reduce(BigDecimal.ZERO, BigDecimal::add);
                        BigDecimal holidayOt = workerRecords.stream()
                                        .filter(r -> "PUBLIC_HOLIDAY".equals(r.getDayType().name()))
                                        .map(Attendance::getOtHours).reduce(BigDecimal.ZERO, BigDecimal::add);

                        BigDecimal hourlyRate = w.getBasicPayRate() != null ? w.getBasicPayRate() : BigDecimal.ZERO;

                        // Real-time OT Cost calculation: weekday=1.5x, rest=2x, holiday=3x
                        BigDecimal otCost = weekdayOt.multiply(hourlyRate).multiply(new BigDecimal("1.5"))
                                        .add(restDayOt.multiply(hourlyRate).multiply(new BigDecimal("2.0")))
                                        .add(holidayOt.multiply(hourlyRate).multiply(new BigDecimal("3.0")));

                        return OTSummaryReportResponse.builder()
                                        .workerName(w.getFullName())
                                        .projectName(workerRecords.get(0).getProject().getName())
                                        .weekdayOt(weekdayOt.doubleValue())
                                        .restDayOt(restDayOt.doubleValue())
                                        .holidayOt(holidayOt.doubleValue())
                                        .totalOtHours(weekdayOt.add(restDayOt).add(holidayOt).doubleValue())
                                        .otCost(otCost)
                                        .build();
                }).collect(Collectors.toList());
        }

        public List<ProjectLabourCostReportResponse> getLabourCostReport(UUID tenantId, UUID projectId, LocalDate start,
                        LocalDate end) {
                List<Attendance> records = attendanceRepository.findByProjectIdAndTenantIdAndAttendanceDateBetween(
                                projectId,
                                tenantId, start, end);
                Map<Worker, List<Attendance>> grouped = records.stream()
                                .collect(Collectors.groupingBy(Attendance::getWorker));

                return grouped.entrySet().stream().map(entry -> {
                        Worker w = entry.getKey();
                        List<Attendance> atts = entry.getValue();
                        double reg = atts.stream().map(Attendance::getRegularHours)
                                        .reduce(BigDecimal.ZERO, BigDecimal::add).doubleValue();
                        double ot = atts.stream().map(Attendance::getOtHours).reduce(BigDecimal.ZERO, BigDecimal::add)
                                        .doubleValue();

                        // Fallback hourly rate if missing
                        double hourlyRate = w.getBasicPayRate() != null ? w.getBasicPayRate().doubleValue() : 0.0;

                        // Fetch dynamic OT multiplier, default to 1.5
                        String otMultStr = settingsService.getSetting("financial.otMultiplier").getData();
                        double otMultiplier = otMultStr != null ? Double.parseDouble(otMultStr) : 1.5;

                        return ProjectLabourCostReportResponse.builder()
                                        .workerName(w.getFullName())
                                        .role(w.getCategory() != null ? w.getCategory().getName() : "N/A")
                                        .totalRegularHours(reg)
                                        .totalOtHours(ot)
                                        .costRate(BigDecimal.valueOf(hourlyRate))
                                        .totalCost(BigDecimal.valueOf((reg + (ot * otMultiplier)) * hourlyRate))
                                        .build();
                }).collect(Collectors.toList());
        }

        public List<ClientBillingSummaryResponse> getClientBillingSummary(UUID tenantId, UUID clientId, LocalDate start,
                        LocalDate end) {
                // Logic: Find billings for projects of this client
                List<Billing> billings = billingRepository.findByTenantId(tenantId).stream()
                                .filter(b -> b.getProject().getContract().getClient().getId().equals(clientId))
                                .collect(Collectors.toList());

                return billings.stream().map(b -> {
                        long workerCount = attendanceRepository.findByProjectIdAndTenantIdAndAttendanceDateBetween(
                                        b.getProject().getId(), tenantId, b.getPeriodStart(), b.getPeriodEnd())
                                        .stream().map(Attendance::getWorker).distinct().count();

                        return ClientBillingSummaryResponse.builder()
                                        .projectName(b.getProject().getName())
                                        .workerCount((int) workerCount)
                                        .totalRegularHours(b.getTotalRegularHours())
                                        .totalOtHours(b.getTotalOtHours())
                                        .labourBilling(b.getTotalLabourBilling())
                                        .allowanceBilling(b.getTotalAllowanceBilling())
                                        .totalBilled(b.getGrandTotal())
                                        .build();
                }).collect(Collectors.toList());
        }

        public List<InvoiceAgingReportResponse> getInvoiceAgingReport(UUID tenantId) {
                List<Invoice> invoices = invoiceRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                                .filter(i -> i.getStatus() != InvoiceStatus.PAID)
                                .collect(Collectors.toList());

                return invoices.stream().map(i -> {
                        long days = ChronoUnit.DAYS.between(i.getDueDate(), LocalDate.now());
                        String bucket = days <= 0 ? "Current" : (days <= 30 ? "1-30" : (days <= 60 ? "31-60" : "60+"));
                        return InvoiceAgingReportResponse.builder()
                                        .invoiceNo(i.getInvoiceNo())
                                        .clientName(i.getClient().getClientName())
                                        .invoiceDate(i.getInvoiceDate())
                                        .dueDate(i.getDueDate())
                                        .amount(i.getTotalAmount())
                                        .paid(i.getAmountPaid())
                                        .outstanding(i.getAmountDue())
                                        .daysOverdue(Math.max(0, days))
                                        .agingBucket(bucket)
                                        .build();
                }).collect(Collectors.toList());
        }

        public List<HeadcountReportResponse> getHeadcountReport(UUID tenantId) {
                List<Project> projects = projectRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                return projects.stream().map(p -> {
                        long deployed = workerDeploymentRepository
                                        .findByProjectIdAndStatus(p.getId(), DeploymentStatus.ACTIVE).size();
                        return HeadcountReportResponse.builder()
                                        .projectName(p.getName())
                                        .requiredHeadcount(
                                                        p.getHeadcountRequired() != null ? p.getHeadcountRequired() : 0)
                                        .actualDeployed((int) deployed)
                                        .gap((p.getHeadcountRequired() != null ? p.getHeadcountRequired() : 0)
                                                        - (int) deployed)
                                        .build();
                }).collect(Collectors.toList());
        }

        public List<DocumentExpiryReportResponse> getDocumentExpiryReport(UUID tenantId) {
                List<WorkerDocument> docs = workerDocumentRepository.findByTenantId(tenantId).stream()
                                .sorted(Comparator.comparing(WorkerDocument::getExpiryDate))
                                .collect(Collectors.toList());

                return docs.stream().map(d -> {
                        long days = ChronoUnit.DAYS.between(LocalDate.now(), d.getExpiryDate());
                        return DocumentExpiryReportResponse.builder()
                                        .workerName(d.getWorker().getFullName())
                                        .docType(d.getDocType().name())
                                        .docNo(d.getDocNo())
                                        .expiryDate(d.getExpiryDate())
                                        .daysRemaining(days)
                                        .status(days < 0 ? "EXPIRED" : (days < 30 ? "EXPIRING_SOON" : "ACTIVE"))
                                        .build();
                }).collect(Collectors.toList());
        }

        public List<ProfitabilityTrendResponse> getProfitabilityTrend(UUID tenantId, UUID projectId) {
                List<ProfitabilityTrendResponse> trends = new ArrayList<>();
                LocalDate now = LocalDate.now();

                for (int i = 5; i >= 0; i--) {
                        LocalDate monthDate = now.minusMonths(i).withDayOfMonth(1);
                        LocalDate start = monthDate;
                        LocalDate end = monthDate.withDayOfMonth(monthDate.lengthOfMonth());

                        BigDecimal monthlyRevenue;
                        BigDecimal monthlyCost;

                        if (projectId != null) {
                                monthlyRevenue = invoiceRepository
                                                .findByProjectIdAndInvoiceDateBetween(projectId, start, end).stream()
                                                .map(Invoice::getTotalAmount)
                                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                                monthlyCost = billingRepository
                                                .findByProjectIdAndBillingDateBetween(projectId, start, end).stream()
                                                .map(b -> b.getGrandTotal())
                                                .reduce(BigDecimal.ZERO, BigDecimal::add);
                        } else {
                                monthlyRevenue = invoiceRepository
                                                .findByTenantIdAndInvoiceDateBetween(tenantId, start, end).stream()
                                                .map(Invoice::getTotalAmount)
                                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                                monthlyCost = billingRepository
                                                .findByTenantIdAndBillingDateBetween(tenantId, start, end).stream()
                                                .map(b -> b.getGrandTotal())
                                                .reduce(BigDecimal.ZERO, BigDecimal::add);
                        }

                        BigDecimal profit = monthlyRevenue.subtract(monthlyCost);
                        double margin = monthlyRevenue.compareTo(BigDecimal.ZERO) > 0
                                        ? profit.divide(monthlyRevenue,
                                                        new java.math.MathContext(4, java.math.RoundingMode.HALF_UP))
                                                        .multiply(new BigDecimal("100")).doubleValue()
                                        : 0.0;

                        trends.add(new ProfitabilityTrendResponse(
                                        monthDate.getMonth().getDisplayName(java.time.format.TextStyle.SHORT,
                                                        Locale.ENGLISH),
                                        monthlyRevenue,
                                        monthlyCost,
                                        profit,
                                        margin));
                }
                return trends;
        }
}
