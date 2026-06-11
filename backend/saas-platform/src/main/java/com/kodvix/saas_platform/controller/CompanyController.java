package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.CompanyRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.CompanyFinancialSummary;
import com.kodvix.saas_platform.dto.response.CompanyResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.CompanyFinancialService;
import com.kodvix.saas_platform.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;
    private final CompanyFinancialService companyFinancialService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyResponse>> create(
            @Valid @RequestBody CompanyRequest   request,
            @AuthenticationPrincipal User admin) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Company created successfully",
                        companyService.createCompany(request, admin)));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompanyResponse>>>
    getAll() {
        return ResponseEntity.ok(
                ApiResponse.success("Companies fetched",
                        companyService.getAllCompanies()));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<CompanyResponse>> getMyCompany(
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Company fetched",
                        companyService.getCompanyById(
                                agent.getCompanyId())));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyResponse>> getById(
            @PathVariable UUID id) {
        return ResponseEntity.ok(
                ApiResponse.success("Company fetched",
                        companyService.getCompanyById(id)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.ok(
                ApiResponse.success("Company updated successfully",
                        companyService.updateCompany(id, request)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyResponse>> toggleStatus(
            @PathVariable UUID id) {
        return ResponseEntity.ok(
                ApiResponse.success("Company status toggled successfully",
                        companyService.toggleCompanyStatus(id)));
    }

    @GetMapping("/{id}/financial-summary")
    @PreAuthorize("hasRole('ADMIN') or hasRole('AGENT')")
    public ResponseEntity<ApiResponse<CompanyFinancialSummary>>
    getFinancialSummary(
            @PathVariable UUID id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Company financial summary fetched",
                        companyFinancialService
                                .getSummary(id, user)));
    }
}
