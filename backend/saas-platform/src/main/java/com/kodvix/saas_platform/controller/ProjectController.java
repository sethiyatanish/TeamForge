package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.ProjectRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.ProjectResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.ProjectService;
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

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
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
