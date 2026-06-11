package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.ProjectRequest;
import com.kodvix.saas_platform.dto.request.ProjectExpenseRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.ProjectResponse;
import com.kodvix.saas_platform.dto.response.ProjectExpenseResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.ProjectService;
import com.kodvix.saas_platform.service.ProjectExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final ProjectExpenseService projectExpenseService;

    @PostMapping("/{projectId}/expenses")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ProjectExpenseResponse>> addExpense(
            @PathVariable UUID projectId,
            @Valid @RequestBody ProjectExpenseRequest request) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Expense added to project",
                        projectExpenseService.addExpense(projectId, request)));
    }

    @DeleteMapping("/expenses/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(
            @PathVariable UUID id) {
        projectExpenseService.deleteExpense(id);
        return ResponseEntity.ok(
                ApiResponse.success("Project expense deleted", null));
    }

    @PostMapping
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ProjectResponse>> create(
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Project created successfully",
                        projectService.createProject(request, agent)));
    }

    @GetMapping
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<List<ProjectResponse>>>
    getMyProjects(
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Projects fetched",
                        projectService.getMyProjects(agent)));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProjectResponse>>>
    getAllProjects() {
        return ResponseEntity.ok(
                ApiResponse.success("All projects fetched",
                        projectService.getAllProjects()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<ProjectResponse>> getProject(
            @PathVariable UUID id,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Project fetched",
                        projectService.getProjectById(id, agent)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> deleteProject(
            @PathVariable UUID id,
            @AuthenticationPrincipal User agent) {
        projectService.deleteProject(id, agent);
        return ResponseEntity.ok(
                ApiResponse.success("Project deleted successfully", null));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProjectResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Project updated",
                        projectService.updateProject(
                                id, request, agent)));
    }
}
