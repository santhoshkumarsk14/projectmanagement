package com.construction.erp.budget.service;

import com.construction.erp.budget.dto.ExpenseRequest;
import com.construction.erp.budget.dto.ExpenseResponse;
import com.construction.erp.budget.entity.Expense;
import com.construction.erp.budget.repository.ExpenseRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ModelMapper modelMapper = new ModelMapper();

    public List<ExpenseResponse> getExpensesByProject(UUID projectId) {
        return expenseRepository.findByProjectIdAndIsDeletedFalse(projectId)
                .stream()
                .map(expense -> modelMapper.map(expense, ExpenseResponse.class))
                .collect(Collectors.toList());
    }

    public List<ExpenseResponse> getAllExpenses(UUID tenantId) {
        return expenseRepository.findByTenantIdAndIsDeletedFalse(tenantId)
                .stream()
                .map(expense -> modelMapper.map(expense, ExpenseResponse.class))
                .collect(Collectors.toList());
    }

    public List<ExpenseResponse> getExpensesByBudget(UUID budgetId, UUID tenantId) {
        return expenseRepository.findByBudgetIdAndTenantIdAndIsDeletedFalse(budgetId, tenantId)
                .stream()
                .map(expense -> modelMapper.map(expense, ExpenseResponse.class))
                .collect(Collectors.toList());
    }

    public ExpenseResponse getExpenseById(UUID id, UUID tenantId) {
        Expense expense = expenseRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", "id", id));
        return modelMapper.map(expense, ExpenseResponse.class);
    }

    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest request, UUID tenantId) {
        Expense expense = modelMapper.map(request, Expense.class);
        expense.setTenantId(tenantId);

        // Auto-approve logic or default fields if needed
        if (expense.getApproved() == null) {
            expense.setApproved(false);
        }

        Expense savedExpense = expenseRepository.save(expense);
        return modelMapper.map(savedExpense, ExpenseResponse.class);
    }

    @Transactional
    public ExpenseResponse updateExpense(UUID id, ExpenseRequest request, UUID tenantId) {
        Expense expense = expenseRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", "id", id));

        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDescription(request.getDescription());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setVendor(request.getVendor());
        expense.setInvoiceNumber(request.getInvoiceNumber());
        expense.setReceiptUrl(request.getReceiptUrl());
        expense.setNotes(request.getNotes());

        // Only update approval if provided (or handle via separate endpoint)
        if (request.getApproved() != null) {
            expense.setApproved(request.getApproved());
            expense.setApprovedBy(request.getApprovedBy());
            expense.setApprovedDate(request.getApprovedDate());
        }

        Expense updatedExpense = expenseRepository.save(expense);
        return modelMapper.map(updatedExpense, ExpenseResponse.class);
    }

    @Transactional
    public void deleteExpense(UUID id, UUID tenantId) {
        Expense expense = expenseRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", "id", id));

        expense.setIsDeleted(true);
        expenseRepository.save(expense);
    }

    @Transactional
    public ExpenseResponse approveExpense(UUID id, UUID tenantId, UUID approverId) {
        Expense expense = expenseRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", "id", id));

        expense.setApproved(true);
        expense.setApprovedBy(approverId);
        expense.setApprovedDate(LocalDate.now());

        return modelMapper.map(expenseRepository.save(expense), ExpenseResponse.class);
    }
}
