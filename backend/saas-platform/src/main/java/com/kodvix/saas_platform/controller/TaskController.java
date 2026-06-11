package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.TaskRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.TaskResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<TaskResponse>> createTask(
            @PathVariable UUID projectId,
            @Valid @RequestBody TaskRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Task created successfully",
                        taskService.createTask(projectId, request, agent)));
    }

    @GetMapping("/project/{projectId}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getTasks(
            @PathVariable UUID projectId,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Tasks fetched",
                        taskService.getTasksByProject(projectId, agent)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTask(
            @PathVariable UUID id,
            @Valid @RequestBody TaskRequest request,
            @AuthenticationPrincipal User agent) {
        return ResponseEntity.ok(
                ApiResponse.success("Task updated successfully",
                        taskService.updateTask(id, request, agent)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> deleteTask(
            @PathVariable UUID id,
            @AuthenticationPrincipal User agent) {
        taskService.deleteTask(id, agent);
        return ResponseEntity.ok(
                ApiResponse.success("Task deleted successfully", null));
    }
}
