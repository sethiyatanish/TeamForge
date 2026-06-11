package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.AssignmentRequest;
import com.kodvix.saas_platform.dto.response.AssignmentResponse;
import com.kodvix.saas_platform.dto.response.ProjectFinancialsResponse;
import com.kodvix.saas_platform.model.Assignment;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.model.ProjectExpense;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ProjectService projectService;
    private final EmployeeService employeeService;
    private final EmployeeRepository employeeRepository;
    private final CompanyExpenseRepository companyExpenseRepository;
    private final ProjectRepository projectRepository;
    private final ProjectExpenseRepository projectExpenseRepository;

    @Transactional
    public void unassignEmployee(UUID projectId, UUID employeeId, User agent) {
        Project project = projectService.getProjectEntityById(projectId);
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied");
        }
        assignmentRepository.deleteByProjectIdAndEmployeeId(projectId, employeeId);
    }

    public AssignmentResponse updateAssignment(UUID projectId, UUID employeeId, AssignmentRequest request, User agent) {
        Project project = projectService.getProjectEntityById(projectId);
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied");
        }

        Assignment assignment = assignmentRepository.findByProjectIdAndEmployeeId(projectId, employeeId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        Employee employee = employeeService.getEmployeeEntityById(employeeId);

        assignment.setMonthsWorked(request.getMonthsWorked());
        assignment.setTotalExpense(employee.getMonthlySalary().multiply(BigDecimal.valueOf(request.getMonthsWorked())));

        return mapToResponse(assignmentRepository.save(assignment), employee);
    }

    public AssignmentResponse assignEmployee(
            UUID projectId,
            AssignmentRequest request,
            User agent) {

        Project project =
                projectService.getProjectEntityById(projectId);

        if (!project.getCompanyId()
                .equals(agent.getCompanyId())) {
            throw new RuntimeException(
                    "Project does not belong to your company");
        }

        // ONE EMPLOYEE ONE PROJECT RULE
        java.util.Optional<Assignment> existingAssignment = assignmentRepository.findByEmployeeId(request.getEmployeeId());
        if (existingAssignment.isPresent()) {
            Project otherProject = projectRepository.findById(existingAssignment.get().getProjectId())
                    .orElseThrow(() -> new RuntimeException("Other project not found"));
            if (otherProject.getStatus() == com.kodvix.saas_platform.enums.ProjectStatus.ACTIVE || 
                otherProject.getStatus() == com.kodvix.saas_platform.enums.ProjectStatus.INACTIVE) {
                throw new RuntimeException("Employee is already assigned to an active project: " + otherProject.getName());
            } else {
                // If it's COMPLETED or ARCHIVED, we can unassign from there or just delete the old assignment record
                assignmentRepository.delete(existingAssignment.get());
            }
        }

        Employee employee =
                employeeService.getEmployeeEntityById(
                        request.getEmployeeId());

        if (!employee.getCompanyId()
                .equals(agent.getCompanyId())) {
            throw new RuntimeException(
                    "Employee does not belong to your company");
        }

        if (assignmentRepository
                .existsByProjectIdAndEmployeeId(
                        projectId,
                        request.getEmployeeId())) {
            throw new RuntimeException(
                    "Employee already assigned to this project");
        }

        BigDecimal totalExpense =
                employee.getMonthlySalary()
                        .multiply(BigDecimal.valueOf(
                                request.getMonthsWorked()));

        Assignment assignment = Assignment.builder()
                .projectId(projectId)
                .employeeId(request.getEmployeeId())
                .monthsWorked(request.getMonthsWorked())
                .totalExpense(totalExpense)
                .build();

        Assignment saved =
                assignmentRepository.save(assignment);

        return mapToResponse(saved, employee);
    }

    public ProjectFinancialsResponse getProjectFinancials(
            UUID projectId, User user) {

        Project project =
                projectService.getProjectEntityById(projectId);

        boolean isAdmin = user.getRole().name()
                .equals("ADMIN");
        boolean isAgentOfCompany = user.getCompanyId() != null
                && user.getCompanyId()
                .equals(project.getCompanyId());

        if (!isAdmin && !isAgentOfCompany) {
            throw new RuntimeException(
                    "Access denied to this project");
        }

        UUID companyId = project.getCompanyId();

        // Distributed Costing Model:
        // Project Cost = (Total Company Salaries + Total Company Infra) / Project Count

        BigDecimal totalSalaries = employeeRepository.sumSalariesByCompanyId(companyId);
        if (totalSalaries == null) totalSalaries = BigDecimal.ZERO;

        BigDecimal totalInfra = companyExpenseRepository.sumExpenseByCompanyId(companyId);
        if (totalInfra == null) totalInfra = BigDecimal.ZERO;

        long projectCount = projectRepository.countByCompanyId(companyId);
        if (projectCount == 0) projectCount = 1;

        BigDecimal totalCompanyMonthlyCost = totalSalaries.add(totalInfra);
        BigDecimal projectCost = totalCompanyMonthlyCost.divide(BigDecimal.valueOf(projectCount), 2, RoundingMode.HALF_UP);

        BigDecimal directExpenses = projectExpenseRepository.sumByProjectId(projectId);
        if (directExpenses == null) directExpenses = BigDecimal.ZERO;

        BigDecimal totalProjectExpense = projectCost.add(directExpenses);
        BigDecimal netProfit = project.getActualRevenue() != null ? project.getActualRevenue().subtract(totalProjectExpense) : totalProjectExpense.negate();

        List<ProjectExpense> projectExpenses = projectExpenseRepository.findByProjectId(projectId);

        List<Assignment> assignments =
                assignmentRepository.findByProjectId(projectId);

        List<AssignmentResponse> assignmentResponses =
                assignments.stream().map(a -> {
                    Employee emp =
                            employeeService
                                    .getEmployeeEntityById(
                                            a.getEmployeeId());
                    return mapToResponse(a, emp);
                }).collect(Collectors.toList());

        List<com.kodvix.saas_platform.dto.response.ProjectExpenseResponse> expenseResponses = projectExpenses.stream()
                .map(e -> com.kodvix.saas_platform.dto.response.ProjectExpenseResponse.builder()
                        .id(e.getId())
                        .projectId(e.getProjectId())
                        .description(e.getDescription())
                        .amount(e.getAmount())
                        .expenseDate(e.getExpenseDate())
                        .build())
                .collect(Collectors.toList());

        return ProjectFinancialsResponse.builder()
                .projectId(project.getId())
                .projectName(project.getName())
                .projectType(project.getProjectType().name())
                .actualRevenue(project.getActualRevenue())
                .totalExpense(totalProjectExpense)
                .netProfit(netProfit)
                .assignments(assignmentResponses)
                .projectExpenses(expenseResponses)
                .build();
    }

    private AssignmentResponse mapToResponse(
            Assignment assignment, Employee employee) {
        return AssignmentResponse.builder()
                .id(assignment.getId())
                .projectId(assignment.getProjectId())
                .employeeId(assignment.getEmployeeId())
                .employeeName(employee.getName())
                .monthlySalary(employee.getMonthlySalary())
                .monthsWorked(assignment.getMonthsWorked())
                .totalExpense(assignment.getTotalExpense())
                .assignedAt(assignment.getAssignedAt())
                .build();
    }
}