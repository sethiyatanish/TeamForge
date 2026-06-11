package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.AssignmentRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.AssignmentResponse;
import com.kodvix.saas_platform.dto.response.ProjectFinancialsResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.AssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    @PostMapping("/{projectId}/assign")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<AssignmentResponse>>
    assign(
            @PathVariable UUID projectId,
            @Valid @RequestBody AssignmentRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.status(201).body(
                ApiResponse.success(
                        "Employee assigned successfully",
                        assignmentService.assignEmployee(
                                projectId, request, agent)));
    }

    @DeleteMapping("/{projectId}/unassign/{employeeId}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> unassign(
            @PathVariable UUID projectId,
            @PathVariable UUID employeeId,
            @AuthenticationPrincipal User agent) {
        assignmentService.unassignEmployee(projectId, employeeId, agent);
        return ResponseEntity.ok(
                ApiResponse.success("Employee unassigned successfully", null));
    }

    @PutMapping("/{projectId}/assignment/{employeeId}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<AssignmentResponse>> updateAssignment(
            @PathVariable UUID projectId,
            @PathVariable UUID employeeId,
            @Valid @RequestBody AssignmentRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Assignment updated successfully",
                        assignmentService.updateAssignment(projectId, employeeId, request, agent)));
    }

    @GetMapping("/{projectId}/financials")
    @PreAuthorize("hasRole('ADMIN') or hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ProjectFinancialsResponse>> getFinancials(
            @PathVariable UUID projectId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Project financials fetched",
                        assignmentService.getProjectFinancials(
                                projectId, user)));
    }
}
