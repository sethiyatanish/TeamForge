package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.AssignmentRequest;
import com.kodvix.saas_platform.dto.response.AssignmentResponse;
import com.kodvix.saas_platform.dto.response.ProjectFinancialsResponse;
import com.kodvix.saas_platform.model.Assignment;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.AssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ProjectService projectService;
    private final EmployeeService employeeService;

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

        BigDecimal totalExpense = assignmentResponses
                .stream()
                .map(AssignmentResponse::getTotalExpense)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal netProfit =
                project.getActualRevenue()
                        .subtract(totalExpense);

        return ProjectFinancialsResponse.builder()
                .projectId(project.getId())
                .projectName(project.getName())
                .projectType(project.getProjectType().name())
                .actualRevenue(project.getActualRevenue())
                .totalExpense(totalExpense)
                .netProfit(netProfit)
                .assignments(assignmentResponses)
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