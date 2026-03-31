package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.EmployeeRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.EmployeeResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @PostMapping
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<EmployeeResponse>>
    addEmployee(
            @Valid @RequestBody EmployeeRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.status(201).body(
                ApiResponse.success(
                        "Employee added successfully",
                        employeeService.addEmployee(
                                request, agent)));
    }

    @GetMapping
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<List<EmployeeResponse>>> getMyEmployees(
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Employees fetched",
                        employeeService.getMyEmployees(agent)));
    }
}
