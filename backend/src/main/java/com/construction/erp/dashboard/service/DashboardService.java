package com.construction.erp.dashboard.service;

import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.enums.InvoiceStatus;
import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.budget.entity.Budget;
import com.construction.erp.budget.entity.Expense;
import com.construction.erp.budget.repository.BudgetRepository;
import com.construction.erp.budget.repository.ExpenseRepository;
import com.construction.erp.dashboard.dto.ActivityResponse;
import com.construction.erp.dashboard.dto.AlertResponse;
import com.construction.erp.dashboard.dto.DashboardStatsResponse;
import com.construction.erp.inventory.entity.Inventory;
import com.construction.erp.inventory.enums.InventoryStatus;
import com.construction.erp.inventory.repository.InventoryRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.enums.ProjectStatus;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.site.entity.DailyLog;
import com.construction.erp.site.entity.SiteTask;
import com.construction.erp.site.entity.TaskStatus;
import com.construction.erp.site.repository.DailyLogRepository;
import com.construction.erp.site.repository.SiteTaskRepository;
import com.construction.erp.worker.enums.DeploymentStatus;
import com.construction.erp.worker.repository.WorkerDeploymentRepository;
import com.construction.erp.worker.repository.WorkerDocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import com.construction.erp.notification.repository.NotificationRepository;

/**
 * Dashboard Service - Aggregates statistics from all modules
 * Uses caching for improved performance
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

        private final ProjectRepository projectRepository;
        private final BudgetRepository budgetRepository;
        private final ExpenseRepository expenseRepository;
        private final InvoiceRepository invoiceRepository;
        private final InventoryRepository inventoryRepository;
        private final SiteTaskRepository siteTaskRepository;
        private final DailyLogRepository dailyLogRepository;
        private final NotificationRepository notificationRepository;
        private final WorkerDocumentRepository workerDocumentRepository;
        private final WorkerDeploymentRepository workerDeploymentRepository;

        /**
         * Get comprehensive dashboard statistics
         * Cached for 5 minutes to improve performance
         */
        @Cacheable(value = "dashboard", key = "#tenantId.toString() + '-' + (#userId != null ? #userId : 'anon')")
        public DashboardStatsResponse getDashboardStats(UUID tenantId, String userId) {
                log.debug("Fetching dashboard stats for tenant: {}", tenantId);
                DashboardStatsResponse.Builder statsBuilder = DashboardStatsResponse.builder();

                // Get all projects for counting
                List<Project> allProjects = projectRepository.findByTenantIdAndIsDeletedFalse(tenantId);

                // Project Statistics
                statsBuilder.totalProjects((long) allProjects.size());
                statsBuilder.activeProjects(
                                allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.ACTIVE).count());
                statsBuilder
                                .completedProjects(allProjects.stream()
                                                .filter(p -> p.getStatus() == ProjectStatus.CLOSED).count());
                statsBuilder.onHoldProjects(
                                allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.ON_HOLD).count());

                // Budget Statistics
                List<Budget> budgets = budgetRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                BigDecimal totalBudgetAllocated = budgets.stream()
                                .map(Budget::getPlannedAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);
                BigDecimal totalBudgetUtilized = budgets.stream()
                                .map(Budget::getActualAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                statsBuilder.totalBudgetAllocated(totalBudgetAllocated);
                statsBuilder.totalBudgetUtilized(totalBudgetUtilized);

                if (totalBudgetAllocated.compareTo(BigDecimal.ZERO) > 0) {
                        double utilizationPercentage = totalBudgetUtilized.multiply(BigDecimal.valueOf(100))
                                        .divide(totalBudgetAllocated, 2, RoundingMode.HALF_UP)
                                        .doubleValue();
                        statsBuilder.budgetUtilizationPercentage(utilizationPercentage);
                } else {
                        statsBuilder.budgetUtilizationPercentage(0.0);
                }

                statsBuilder.totalRemainingBudget(totalBudgetAllocated.subtract(totalBudgetUtilized));

                // Site Statistics
                List<SiteTask> tasks = siteTaskRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                statsBuilder.activeSites((long) tasks.stream()
                                .filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS)
                                .map(t -> t.getProject().getId())
                                .distinct()
                                .count());
                statsBuilder.totalSites((long) tasks.stream()
                                .map(t -> t.getProject().getId())
                                .distinct()
                                .count());
                statsBuilder.tasksInProgress(
                                tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count());
                statsBuilder.tasksCompleted(tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count());
                statsBuilder.tasksOverdue(tasks.stream()
                                .filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getDueDate() != null
                                                && t.getDueDate().isBefore(LocalDate.now()))
                                .count());

                // Invoice Statistics
                List<Invoice> invoices = invoiceRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                statsBuilder.pendingInvoices(invoices.stream()
                                .filter(i -> i.getStatus() == InvoiceStatus.GENERATED
                                                || i.getStatus() == InvoiceStatus.SENT)
                                .count());
                statsBuilder.overdueInvoices(0L); // Need to calculate overdue dynamically based on due date, removing
                                                  // enum dependency
                statsBuilder.totalPendingAmount(invoices.stream()
                                .filter(i -> i.getStatus() == InvoiceStatus.GENERATED
                                                || i.getStatus() == InvoiceStatus.SENT)
                                .map(Invoice::getTotalAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add));
                statsBuilder.totalOverdueAmount(BigDecimal.ZERO); // Calculated differently now
                statsBuilder.totalPaidAmount(invoices.stream()
                                .filter(i -> i.getStatus() == InvoiceStatus.PAID)
                                .map(Invoice::getTotalAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add));

                // Inventory Statistics
                List<Inventory> inventoryItems = inventoryRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                statsBuilder.lowStockItems(inventoryItems.stream()
                                .filter(i -> i.getStatus() == InventoryStatus.LOW_STOCK).count());
                statsBuilder.outOfStockItems(inventoryItems.stream()
                                .filter(i -> i.getStatus() == InventoryStatus.OUT_OF_STOCK).count());
                statsBuilder.totalInventoryItems((long) inventoryItems.size());
                statsBuilder.totalInventoryValue(inventoryItems.stream()
                                .map(i -> i.getUnitPrice().multiply(i.getQuantity()))
                                .reduce(BigDecimal.ZERO, BigDecimal::add));

                // Expense Statistics
                List<Expense> expenses = expenseRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                statsBuilder.totalExpenses(expenses.stream()
                                .map(Expense::getAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add));
                statsBuilder.approvedExpenses(expenses.stream()
                                .filter(e -> e.getApproved())
                                .map(Expense::getAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add));
                statsBuilder.pendingExpenses(expenses.stream()
                                .map(Expense::getAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add));

                // Worker Statistics
                statsBuilder.totalWorkersDeployed(
                                workerDeploymentRepository.countByTenantIdAndStatus(tenantId, DeploymentStatus.ACTIVE));

                // Document Statistics
                long expiringDocs = workerDocumentRepository.findByTenantIdAndExpiryDateBetween(
                                tenantId, LocalDate.now(), LocalDate.now().plusDays(30)).size();
                statsBuilder.expiringDocumentsCount(expiringDocs);

                // Performance Metrics
                // Performance Metrics - Generate alerts without recursion
                List<AlertResponse> alerts = generateAlertsInternal(statsBuilder.build());
                statsBuilder.activeAlerts(alerts.size());

                if (userId != null) {
                        statsBuilder.unreadNotifications((int) notificationRepository
                                        .countByUserIdAndIsReadFalseAndIsDeletedFalse(userId));
                } else {
                        statsBuilder.unreadNotifications(0);
                }

                statsBuilder.lastUpdated(LocalDateTime.now());

                return statsBuilder.build();
        }

        /**
         * Get recent activity feed
         * Cached for 2 minutes
         */
        @Cacheable(value = "dashboard", key = "'activity-' + #tenantId.toString() + '-' + #limit")
        public List<ActivityResponse> getRecentActivity(UUID tenantId, int limit) {
                log.debug("Fetching recent activity for tenant: {}, limit: {}", tenantId, limit);
                List<ActivityResponse> activities = new ArrayList<>();

                // Get recent site logs as activity
                List<DailyLog> recentLogs = dailyLogRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                activities.addAll(recentLogs.stream()
                                .limit(limit)
                                .map(this::mapDailyLogToActivity)
                                .collect(Collectors.toList()));

                // Sort by timestamp descending
                activities.sort((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));

                return activities.stream().limit(limit).collect(Collectors.toList());
        }

        public List<AlertResponse> generateAlerts(UUID tenantId, String userId) {
                DashboardStatsResponse stats = getDashboardStats(tenantId, userId);
                return generateAlertsInternal(stats);
        }

        /**
         * Internal alert generation to avoid recursion
         */
        private List<AlertResponse> generateAlertsInternal(DashboardStatsResponse stats) {
                List<AlertResponse> alerts = new ArrayList<>();

                if (stats == null)
                        return alerts;
                if (stats.getBudgetUtilizationPercentage() != null && stats.getBudgetUtilizationPercentage() > 90) {
                        alerts.add(AlertResponse.builder()
                                        .id(UUID.randomUUID().toString())
                                        .type("BUDGET_WARNING")
                                        .message("Budget utilization has exceeded 90%")
                                        .severity(stats.getBudgetUtilizationPercentage() > 95 ? "CRITICAL" : "HIGH")
                                        .timestamp(LocalDateTime.now())
                                        .actionUrl("/budget")
                                        .category("BUDGET")
                                        .build());
                }

                // Overdue Invoices Alert
                if (stats.getOverdueInvoices() != null && stats.getOverdueInvoices() > 0) {
                        alerts.add(AlertResponse.builder()
                                        .id(UUID.randomUUID().toString())
                                        .type("INVOICE_OVERDUE")
                                        .message(stats.getOverdueInvoices() + " invoice(s) are overdue")
                                        .severity("HIGH")
                                        .timestamp(LocalDateTime.now())
                                        .actionUrl("/invoices?status=OVERDUE")
                                        .category("INVOICE")
                                        .build());
                }

                // Low Stock Alert
                if (stats.getLowStockItems() != null && stats.getLowStockItems() > 0) {
                        alerts.add(AlertResponse.builder()
                                        .id(UUID.randomUUID().toString())
                                        .type("INVENTORY_LOW_STOCK")
                                        .message(stats.getLowStockItems() + " inventory item(s) are running low")
                                        .severity("MEDIUM")
                                        .timestamp(LocalDateTime.now())
                                        .actionUrl("/inventory?status=LOW_STOCK")
                                        .category("INVENTORY")
                                        .build());
                }

                // Out of Stock Alert
                if (stats.getOutOfStockItems() != null && stats.getOutOfStockItems() > 0) {
                        alerts.add(AlertResponse.builder()
                                        .id(UUID.randomUUID().toString())
                                        .type("INVENTORY_OUT_OF_STOCK")
                                        .message(stats.getOutOfStockItems() + " inventory item(s) are out of stock")
                                        .severity("CRITICAL")
                                        .timestamp(LocalDateTime.now())
                                        .actionUrl("/inventory?status=OUT_OF_STOCK")
                                        .category("INVENTORY")
                                        .build());
                }

                // Pending Expenses Alert
                if (stats.getPendingExpenses() != null &&
                                stats.getPendingExpenses().compareTo(BigDecimal.valueOf(10000)) > 0) {
                        alerts.add(AlertResponse.builder()
                                        .id(UUID.randomUUID().toString())
                                        .type("EXPENSE_PENDING")
                                        .message("Pending expenses exceed $10,000")
                                        .severity("MEDIUM")
                                        .timestamp(LocalDateTime.now())
                                        .actionUrl("/expenses?approved=false")
                                        .category("EXPENSE")
                                        .build());
                }

                return alerts;
        }

        /**
         * Map DailyLog entity to ActivityResponse
         */
        private ActivityResponse mapDailyLogToActivity(DailyLog log) {
                String type = log.getType() != null ? log.getType().name() : "LOG";
                return ActivityResponse.builder()
                                .id(log.getId().toString())
                                .type(type)
                                .description(log.getAction())
                                .timestamp(log.getLogTime() != null ? log.getLogTime() : LocalDateTime.now())
                                .entityType("DAILY_LOG")
                                .entityId(log.getId().toString())
                                .userName(log.getReportedBy())
                                .projectName(log.getProject() != null ? log.getProject().getName() : null)
                                .build();
        }
}
