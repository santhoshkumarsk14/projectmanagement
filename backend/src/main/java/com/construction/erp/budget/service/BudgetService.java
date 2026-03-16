package com.construction.erp.budget.service;

import com.construction.erp.budget.dto.BudgetRequest;
import com.construction.erp.budget.dto.BudgetResponse;
import com.construction.erp.budget.entity.Budget;
import com.construction.erp.budget.entity.BudgetModificationRequest;
import com.construction.erp.budget.repository.BudgetModificationRepository;
import com.construction.erp.budget.repository.BudgetRepository;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.validation.StateTransitionValidator;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.service.NotificationService;
import com.construction.erp.auth.enums.UserRole;
import com.construction.erp.budget.enums.BudgetStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for Budget Management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final BudgetModificationRepository budgetModificationRepository;
    private final ProjectRepository projectRepository;
    private final NotificationService notificationService;
    private final StateTransitionValidator stateTransitionValidator;
    private final ModelMapper modelMapper = new ModelMapper();

    public List<BudgetResponse> getBudgetsByProject(UUID projectId, UUID tenantId) {
        return budgetRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId)
                .stream()
                .map(budget -> modelMapper.map(budget, BudgetResponse.class))
                .collect(Collectors.toList());
    }

    public BudgetResponse getBudgetById(UUID tenantId, UUID budgetId) {
        Budget budget = budgetRepository.findByIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));
        return modelMapper.map(budget, BudgetResponse.class);
    }

    public List<BudgetResponse> getAllBudgets(UUID tenantId) {
        return budgetRepository.findByTenantIdAndIsDeletedFalse(tenantId)
                .stream()
                .map(budget -> modelMapper.map(budget, BudgetResponse.class))
                .collect(Collectors.toList());
    }

    @Transactional
    public BudgetResponse createBudget(UUID tenantId, BudgetRequest request) {
        Budget budget = modelMapper.map(request, Budget.class);
        budget.setTenantId(tenantId);
        budget.setStatus(BudgetStatus.REQUESTED); // Initial state

        Budget savedBudget = budgetRepository.save(budget);
        log.info("Created budget for project: {}", savedBudget.getProjectId());

        return modelMapper.map(savedBudget, BudgetResponse.class);
    }

    @Transactional
    public BudgetResponse updateBudget(UUID tenantId, UUID budgetId, BudgetRequest request) {
        Budget budget = budgetRepository.findByIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));

        if (request.getStatus() != null && request.getStatus() != budget.getStatus()) {
            stateTransitionValidator.validateBudgetTransition(budget.getStatus(), request.getStatus());
            budget.setStatus(request.getStatus());
        }

        budget.setCategory(request.getCategory());
        budget.setPlannedAmount(request.getPlannedAmount());
        budget.setActualAmount(request.getActualAmount());
        budget.setNotes(request.getNotes());
        budget.setBudgetDate(request.getBudgetDate());

        Budget updatedBudget = budgetRepository.save(budget);
        return modelMapper.map(updatedBudget, BudgetResponse.class);
    }

    @Transactional
    public void deleteBudget(UUID tenantId, UUID budgetId) {
        Budget budget = budgetRepository.findByIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));

        budget.setIsDeleted(true);
        budgetRepository.save(budget);
        log.info("Deleted budget: {}", budgetId);
    }

    /**
     * Get total budget summary for a project
     */
    public BigDecimal getTotalPlannedBudget(UUID projectId, UUID tenantId) {
        BigDecimal total = budgetRepository.getTotalPlannedBudget(projectId, tenantId);
        return total != null ? total : BigDecimal.ZERO;
    }

    public BigDecimal getTotalActualCost(UUID projectId, UUID tenantId) {
        BigDecimal total = budgetRepository.getTotalActualCost(projectId, tenantId);
        return total != null ? total : BigDecimal.ZERO;
    }

    /* ─── BUDGET MODIFICATION REQUESTS ─── */

    @Transactional
    public BudgetModificationRequest createModificationRequest(UUID tenantId, BudgetModificationRequest request) {
        request.setTenantId(tenantId);

        // Auto-detect if this exceeds the project's allocated budget
        BigDecimal projectBudget = getTotalPlannedBudget(request.getProjectId(), tenantId);
        BigDecimal currentCost = getTotalActualCost(request.getProjectId(), tenantId);
        boolean exceedsBudget = currentCost.add(request.getAmount()).compareTo(projectBudget) > 0;
        request.setExceedsAllocatedBudget(exceedsBudget);

        if (exceedsBudget) {
            request.setStatus(BudgetModificationRequest.RequestStatus.PENDING_OWNER_APPROVAL);
        } else {
            // Within budget → skip owner, go straight to accountant queue
            request.setStatus(BudgetModificationRequest.RequestStatus.PENDING_DISBURSEMENT);
        }

        BudgetModificationRequest savedRequest = budgetModificationRepository.save(request);

        String projectName = projectRepository.findById(request.getProjectId())
                .map(p -> p.getName())
                .orElse("Unknown Project");

        if (exceedsBudget) {
            // Notify Owners for approval
            notificationService.notifyAllByRole(
                    tenantId,
                    UserRole.ORGANIZATION_OWNER,
                    "Budget Request Requires Approval",
                    "A budget request of $" + request.getAmount() + " for project '" + projectName
                            + "' exceeds the allocated budget and requires your approval.",
                    NotificationType.WARNING,
                    NotificationPriority.HIGH,
                    "BUDGET",
                    "/app/owner/budget-approvals");
        } else {
            // Notify Accountants for disbursement
            notificationService.notifyAllByRole(
                    tenantId,
                    UserRole.ACCOUNTANT,
                    "New Budget Disbursement",
                    "A budget request of $" + request.getAmount() + " for project '" + projectName
                            + "' is ready for disbursement.",
                    NotificationType.INFO,
                    NotificationPriority.NORMAL,
                    "BUDGET",
                    "/app/accountant/budget-tasks");
        }

        return savedRequest;
    }

    public List<BudgetModificationRequest> getPendingRequests(UUID tenantId) {
        return budgetModificationRepository.findByTenantIdAndStatus(tenantId,
                BudgetModificationRequest.RequestStatus.PENDING_OWNER_APPROVAL);
    }

    public List<BudgetModificationRequest> getRequestsByStatus(UUID tenantId,
            BudgetModificationRequest.RequestStatus status) {
        return budgetModificationRepository.findByTenantIdAndStatus(tenantId, status);
    }

    public List<BudgetModificationRequest> getAllRequests(UUID tenantId) {
        return budgetModificationRepository.findByTenantId(tenantId);
    }

    @Transactional
    public BudgetModificationRequest updateRequestStatus(UUID tenantId, UUID requestId,
            BudgetModificationRequest.RequestStatus status, String notes, UUID approverId) {
        BudgetModificationRequest request = budgetModificationRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (!request.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("Request not found");
        }

        request.setStatus(status);
        request.setApproverNotes(notes);
        request.setApproverId(approverId);

        if (status == BudgetModificationRequest.RequestStatus.PENDING_DISBURSEMENT) {
            request.setOwnerApprovedAt(java.time.LocalDateTime.now());
            // Notify accountants that this is ready for disbursement
            notificationService.notifyAllByRole(
                    tenantId,
                    UserRole.ACCOUNTANT,
                    "Budget Approved — Ready for Disbursement",
                    "Budget request of $" + request.getAmount() + " has been approved and is ready for disbursement.",
                    NotificationType.INFO,
                    NotificationPriority.HIGH,
                    "BUDGET",
                    "/app/accountant/budget-tasks");
        }

        BudgetModificationRequest savedRequest = budgetModificationRepository.save(request);

        // Notify requester of status change
        String projectName = projectRepository.findById(request.getProjectId())
                .map(p -> p.getName())
                .orElse("Project");

        notificationService.createNotification(
                request.getRequesterId().toString(),
                tenantId,
                "Budget Request " + status,
                "Your budget request for project '" + projectName + "' has been "
                        + status.name().toLowerCase().replace("_", " ") + ".",
                status == BudgetModificationRequest.RequestStatus.PENDING_DISBURSEMENT ? NotificationType.SUCCESS
                        : NotificationType.ERROR,
                NotificationPriority.NORMAL,
                "/app/manager/budget-requests",
                "BUDGET");

        return savedRequest;
    }

    @Transactional
    public BudgetModificationRequest accountantProcess(UUID tenantId, UUID requestId, String notes, UUID accountantId) {
        BudgetModificationRequest request = budgetModificationRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (!request.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("Request not found");
        }

        if (request.getStatus() != BudgetModificationRequest.RequestStatus.PENDING_DISBURSEMENT) {
            throw new IllegalStateException("Request is not pending disbursement");
        }

        request.setStatus(BudgetModificationRequest.RequestStatus.DISBURSED);
        request.setAccountantId(accountantId);
        request.setAccountantNotes(notes);
        request.setAccountantProcessedAt(java.time.LocalDateTime.now());

        BudgetModificationRequest savedRequest = budgetModificationRepository.save(request);

        // Notify requester
        notificationService.createNotification(
                request.getRequesterId().toString(),
                tenantId,
                "Budget Disbursed",
                "Your budget request of $" + request.getAmount() + " has been processed and disbursed.",
                NotificationType.SUCCESS,
                NotificationPriority.NORMAL,
                "/app/manager/budget-requests",
                "BUDGET");

        return savedRequest;
    }

    @Transactional
    public BudgetModificationRequest accountantReject(UUID tenantId, UUID requestId, String notes, UUID accountantId) {
        BudgetModificationRequest request = budgetModificationRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (!request.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("Request not found");
        }

        request.setStatus(BudgetModificationRequest.RequestStatus.ACCOUNTANT_REJECTED);
        request.setAccountantId(accountantId);
        request.setAccountantNotes(notes);
        request.setAccountantProcessedAt(java.time.LocalDateTime.now());

        return budgetModificationRepository.save(request);
    }

    public void validateBudgetHealth(UUID projectId, UUID tenantId) {
        BigDecimal planned = getTotalPlannedBudget(projectId, tenantId);
        BigDecimal actual = getTotalActualCost(projectId, tenantId);

        if (planned == null || planned.compareTo(BigDecimal.ZERO) == 0)
            return;

        BigDecimal usage = (actual != null ? actual : BigDecimal.ZERO).divide(planned, 4,
                java.math.RoundingMode.HALF_UP);

        if (usage.compareTo(BigDecimal.ONE) > 0) {
            throw new IllegalStateException("Budget Limit Exceeded: " + usage.multiply(BigDecimal.valueOf(100))
                    + "%. Management override required.");
        } else if (usage.compareTo(new BigDecimal("0.9")) > 0) {
            log.warn("Project {} budget usage is critical: {}", projectId, usage);
        }
    }

    /**
     * WORKFLOW: Approve Budget (REQUESTED → APPROVED)
     * Only ORGANIZATION_OWNER can approve
     */
    @Transactional
    public BudgetResponse approveBudget(UUID tenantId, UUID budgetId, UUID approverId) {
        Budget budget = budgetRepository.findByIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));

        stateTransitionValidator.validateBudgetTransition(budget.getStatus(), BudgetStatus.APPROVED);

        budget.setStatus(BudgetStatus.APPROVED);
        Budget saved = budgetRepository.save(budget);

        // Notify accountant that budget is ready for disbursement
        notificationService.sendNotification(
                tenantId,
                "ACCOUNTANT",
                "Budget Approved",
                "Budget request of $" + budget.getPlannedAmount() + " has been approved and is ready for disbursement.",
                com.construction.erp.notification.entity.NotificationType.TASK,
                NotificationPriority.HIGH);

        return modelMapper.map(saved, BudgetResponse.class);
    }

    /**
     * WORKFLOW: Disburse Budget (APPROVED → DISBURSED)
     * Only ACCOUNTANT can disburse
     */
    @Transactional
    public BudgetResponse disburseBudget(UUID tenantId, UUID budgetId, String disbursementNotes) {
        Budget budget = budgetRepository.findByIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));

        stateTransitionValidator.validateBudgetTransition(budget.getStatus(), BudgetStatus.DISBURSED);

        budget.setStatus(BudgetStatus.DISBURSED);
        if (disbursementNotes != null) {
            budget.setNotes(budget.getNotes() != null ? budget.getNotes() + "\n" + disbursementNotes
                    : disbursementNotes);
        }

        Budget saved = budgetRepository.save(budget);

        // Notify PM
        com.construction.erp.project.entity.Project project = projectRepository.findById(budget.getProjectId())
                .orElse(null);
        if (project != null && project.getAssignedPmId() != null) {
            notificationService.sendNotification(
                    tenantId,
                    project.getAssignedPmId(),
                    "Budget Disbursed",
                    "Budget of $" + budget.getPlannedAmount() + " has been disbursed for project: "
                            + project.getName(),
                    com.construction.erp.notification.entity.NotificationType.SUCCESS,
                    NotificationPriority.MEDIUM);
        }

        return modelMapper.map(saved, BudgetResponse.class);
    }

    /**
     * WORKFLOW: Close Budget (DISBURSED → CLOSED)
     * Only ACCOUNTANT can close
     */
    @Transactional
    public BudgetResponse closeBudget(UUID tenantId, UUID budgetId) {
        Budget budget = budgetRepository.findByIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));

        stateTransitionValidator.validateBudgetTransition(budget.getStatus(), BudgetStatus.CLOSED);

        budget.setStatus(BudgetStatus.CLOSED);
        Budget saved = budgetRepository.save(budget);

        return modelMapper.map(saved, BudgetResponse.class);
    }
}
