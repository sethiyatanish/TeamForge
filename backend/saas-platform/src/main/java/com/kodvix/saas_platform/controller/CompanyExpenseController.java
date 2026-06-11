package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.ExpenseResponse;
import com.kodvix.saas_platform.dto.request.ExpenseRequest;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.CompanyExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access
        .prepost.PreAuthorize;
import org.springframework.security.core
        .annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/expenses")
@RequiredArgsConstructor
public class CompanyExpenseController {

    private final CompanyExpenseService
            expenseService;

    @PostMapping
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ExpenseResponse>> add(
            @Valid @RequestBody
            ExpenseRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.status(201).body(
                ApiResponse.success(
                        "Expense added successfully",
                        expenseService.addExpense(
                                request, agent)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> getMyExpenses(
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Expenses fetched",
                        expenseService.getMyExpenses(
                                agent)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ExpenseResponse>> getExpense(
            @PathVariable UUID id,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Expense fetched",
                        expenseService.getExpenseById(id, agent)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ExpenseResponse>> updateExpense(
            @PathVariable UUID id,
            @Valid @RequestBody ExpenseRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Expense updated successfully",
                        expenseService.updateExpense(id, request, agent)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(
            @PathVariable UUID id,
            @AuthenticationPrincipal User agent) {
        expenseService.deleteExpense(id, agent);
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Expense deleted successfully", null));
    }

    @GetMapping("/company/{companyId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> getByCompany(
            @PathVariable UUID companyId) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Company expenses fetched",
                        expenseService
                                .getExpensesByCompanyId(
                                        companyId)));
    }
}
