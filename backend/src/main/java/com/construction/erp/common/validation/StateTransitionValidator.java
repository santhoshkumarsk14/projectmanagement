package com.construction.erp.common.validation;

import com.construction.erp.billing.enums.InvoiceStatus;
import com.construction.erp.budget.enums.BudgetStatus;
import com.construction.erp.project.enums.ProjectStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 * State Machine Transition Validator
 * THE SINGLE SOURCE OF TRUTH for all state transitions across the application.
 * Invalid transitions result in HTTP 409 Conflict.
 *
 * PRODUCTION HARDENING:
 * - Added REJECTED state for Project
 * - Added APPROVED/REJECTED states for Invoice
 * - Aligned with InvoiceService state machine
 * - All entity state machines must be defined here — NOWHERE ELSE
 */
@Component
public class StateTransitionValidator {

    // Project State Machine:
    //   DRAFT → APPROVED (by Owner)
    //   DRAFT → REJECTED (by Owner)
    //   REJECTED → DRAFT (resubmission)
    //   APPROVED → ACTIVE (by assigned PM)
    //   ACTIVE → ON_HOLD (by Admin)
    //   ACTIVE → CLOSED (by Admin)
    //   ON_HOLD → ACTIVE (by Admin - resume)
    //   ON_HOLD → CLOSED (by Admin)
    //   CLOSED → (terminal)
    private static final Map<ProjectStatus, Set<ProjectStatus>> PROJECT_TRANSITIONS = Map.of(
            ProjectStatus.DRAFT, EnumSet.of(ProjectStatus.APPROVED, ProjectStatus.REJECTED),
            ProjectStatus.APPROVED, EnumSet.of(ProjectStatus.ACTIVE),
            ProjectStatus.REJECTED, EnumSet.of(ProjectStatus.DRAFT),
            ProjectStatus.ACTIVE, EnumSet.of(ProjectStatus.ON_HOLD, ProjectStatus.CLOSED),
            ProjectStatus.ON_HOLD, EnumSet.of(ProjectStatus.ACTIVE, ProjectStatus.CLOSED),
            ProjectStatus.CLOSED, EnumSet.noneOf(ProjectStatus.class) // Terminal state
    );

    // Budget State Machine:
    //   REQUESTED → APPROVED (by Owner)
    //   REQUESTED → REJECTED (by Owner)
    //   APPROVED → DISBURSED (by Accountant)
    //   DISBURSED → CLOSED
    //   REJECTED → (terminal)
    //   CLOSED → (terminal)
    private static final Map<BudgetStatus, Set<BudgetStatus>> BUDGET_TRANSITIONS = Map.of(
            BudgetStatus.REQUESTED, EnumSet.of(BudgetStatus.APPROVED, BudgetStatus.REJECTED),
            BudgetStatus.APPROVED, EnumSet.of(BudgetStatus.DISBURSED),
            BudgetStatus.REJECTED, EnumSet.noneOf(BudgetStatus.class),
            BudgetStatus.DISBURSED, EnumSet.of(BudgetStatus.CLOSED),
            BudgetStatus.CLOSED, EnumSet.noneOf(BudgetStatus.class)
    );

    // Invoice State Machine (AUTHORITATIVE - InvoiceService MUST defer to this):
    //   DRAFT → GENERATED (system)
    //   GENERATED → APPROVED (by Owner)
    //   GENERATED → REJECTED (by Owner)
    //   APPROVED → SENT (by Accountant)
    //   REJECTED → GENERATED (revision cycle)
    //   SENT → PAID (payment received)
    //   PAID → CLOSED (final reconciliation)
    //   Any non-terminal → CLOSED (admin override)
    private static final Map<InvoiceStatus, Set<InvoiceStatus>> INVOICE_TRANSITIONS = Map.of(
            InvoiceStatus.DRAFT, EnumSet.of(InvoiceStatus.GENERATED, InvoiceStatus.CLOSED),
            InvoiceStatus.GENERATED, EnumSet.of(InvoiceStatus.APPROVED, InvoiceStatus.REJECTED, InvoiceStatus.CLOSED),
            InvoiceStatus.APPROVED, EnumSet.of(InvoiceStatus.SENT, InvoiceStatus.CLOSED),
            InvoiceStatus.REJECTED, EnumSet.of(InvoiceStatus.GENERATED, InvoiceStatus.CLOSED),
            InvoiceStatus.SENT, EnumSet.of(InvoiceStatus.PAID, InvoiceStatus.CLOSED),
            InvoiceStatus.PAID, EnumSet.of(InvoiceStatus.CLOSED),
            InvoiceStatus.CLOSED, EnumSet.noneOf(InvoiceStatus.class)
    );

    /**
     * Validate Project state transition
     * 
     * @throws ResponseStatusException with 409 if transition is invalid
     */
    public void validateProjectTransition(ProjectStatus currentStatus, ProjectStatus newStatus) {
        if (currentStatus == newStatus) {
            return; // No-op transition is allowed
        }

        Set<ProjectStatus> allowedTransitions = PROJECT_TRANSITIONS.get(currentStatus);
        if (allowedTransitions == null || !allowedTransitions.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    String.format("Invalid project state transition: %s → %s", currentStatus, newStatus));
        }
    }

    /**
     * Validate Budget state transition
     * 
     * @throws ResponseStatusException with 409 if transition is invalid
     */
    public void validateBudgetTransition(BudgetStatus currentStatus, BudgetStatus newStatus) {
        if (currentStatus == newStatus) {
            return;
        }

        Set<BudgetStatus> allowedTransitions = BUDGET_TRANSITIONS.get(currentStatus);
        if (allowedTransitions == null || !allowedTransitions.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    String.format("Invalid budget state transition: %s → %s", currentStatus, newStatus));
        }
    }

    /**
     * Validate Invoice state transition
     * 
     * @throws ResponseStatusException with 409 if transition is invalid
     */
    public void validateInvoiceTransition(InvoiceStatus currentStatus, InvoiceStatus newStatus) {
        if (currentStatus == newStatus) {
            return;
        }

        Set<InvoiceStatus> allowedTransitions = INVOICE_TRANSITIONS.get(currentStatus);
        if (allowedTransitions == null || !allowedTransitions.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    String.format("Invalid invoice state transition: %s → %s", currentStatus, newStatus));
        }
    }

    /**
     * Get all valid next states for a project
     */
    public Set<ProjectStatus> getValidProjectTransitions(ProjectStatus currentStatus) {
        return PROJECT_TRANSITIONS.getOrDefault(currentStatus, EnumSet.noneOf(ProjectStatus.class));
    }

    /**
     * Get all valid next states for a budget
     */
    public Set<BudgetStatus> getValidBudgetTransitions(BudgetStatus currentStatus) {
        return BUDGET_TRANSITIONS.getOrDefault(currentStatus, EnumSet.noneOf(BudgetStatus.class));
    }

    /**
     * Get all valid next states for an invoice
     */
    public Set<InvoiceStatus> getValidInvoiceTransitions(InvoiceStatus currentStatus) {
        return INVOICE_TRANSITIONS.getOrDefault(currentStatus, EnumSet.noneOf(InvoiceStatus.class));
    }
}
