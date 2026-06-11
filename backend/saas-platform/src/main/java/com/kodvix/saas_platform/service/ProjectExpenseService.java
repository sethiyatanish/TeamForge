package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.ProjectExpenseRequest;
import com.kodvix.saas_platform.dto.response.ProjectExpenseResponse;
import com.kodvix.saas_platform.model.ProjectExpense;
import com.kodvix.saas_platform.repository.ProjectExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectExpenseService {

    private final ProjectExpenseRepository projectExpenseRepository;

    public ProjectExpenseResponse addExpense(UUID projectId, ProjectExpenseRequest request) {
        ProjectExpense expense = ProjectExpense.builder()
                .projectId(projectId)
                .description(request.getDescription())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .build();
        return mapToResponse(projectExpenseRepository.save(expense));
    }

    public List<ProjectExpenseResponse> getExpensesByProject(UUID projectId) {
        return projectExpenseRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void deleteExpense(UUID id) {
        projectExpenseRepository.deleteById(id);
    }

    private ProjectExpenseResponse mapToResponse(ProjectExpense expense) {
        return ProjectExpenseResponse.builder()
                .id(expense.getId())
                .projectId(expense.getProjectId())
                .description(expense.getDescription())
                .amount(expense.getAmount())
                .expenseDate(expense.getExpenseDate())
                .build();
    }
}
