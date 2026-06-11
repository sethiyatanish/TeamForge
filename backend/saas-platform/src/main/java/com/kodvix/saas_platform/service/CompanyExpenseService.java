package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.response.ExpenseResponse;
import com.kodvix.saas_platform.dto.request.ExpenseRequest;
import com.kodvix.saas_platform.model.CompanyExpense;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.CompanyExpenseRepository;
import com.kodvix.saas_platform.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyExpenseService {

    private final CompanyExpenseRepository
            expenseRepository;
    private final CompanyRepository
            companyRepository;

    public ExpenseResponse addExpense(
            ExpenseRequest request, User agent) {

        companyRepository
                .findById(agent.getCompanyId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"));

        CompanyExpense expense =
                CompanyExpense.builder()
                        .companyId(agent.getCompanyId())
                        .category(request.getCategory())
                        .description(request.getDescription())
                        .amount(request.getAmount())
                        .expenseDate(request.getExpenseDate())
                        .addedBy(agent.getId())
                        .build();

        return mapToResponse(
                expenseRepository.save(expense));
    }

    public List<ExpenseResponse> getMyExpenses(
            User agent) {
        return expenseRepository
                .findByCompanyId(agent.getCompanyId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ExpenseResponse getExpenseById(UUID id, User agent) {
        return mapToResponse(expenseRepository
                .findByIdAndCompanyId(id, agent.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Expense not found or access denied")));
    }

    public ExpenseResponse updateExpense(UUID id, ExpenseRequest request, User agent) {
        CompanyExpense expense = expenseRepository
                .findByIdAndCompanyId(id, agent.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Expense not found or access denied"));
        
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDescription(request.getDescription());
        expense.setExpenseDate(request.getExpenseDate());
        
        return mapToResponse(expenseRepository.save(expense));
    }

    public void deleteExpense(UUID id, User agent) {
        CompanyExpense expense = expenseRepository
                .findByIdAndCompanyId(id, agent.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Expense not found or access denied"));
        expenseRepository.delete(expense);
    }

    public List<ExpenseResponse>
    getExpensesByCompanyId(UUID companyId) {
        companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"));
        return expenseRepository
                .findByCompanyId(companyId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BigDecimal getTotalInfraExpense(
            UUID companyId) {
        return expenseRepository
                .sumExpenseByCompanyId(companyId);
    }

    private ExpenseResponse mapToResponse(
            CompanyExpense e) {
        return ExpenseResponse.builder()
                .id(e.getId())
                .companyId(e.getCompanyId())
                .category(e.getCategory())
                .description(e.getDescription())
                .amount(e.getAmount())
                .expenseDate(e.getExpenseDate())
                .addedBy(e.getAddedBy())
                .createdAt(e.getCreatedAt())
                .build();
    }
}
