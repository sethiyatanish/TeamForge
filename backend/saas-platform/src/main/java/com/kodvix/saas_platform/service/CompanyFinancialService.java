package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.response.CompanyFinancialSummary;
import com.kodvix.saas_platform.dto.response.ProjectTypeSummary;
import com.kodvix.saas_platform.enums.ProjectType;
import com.kodvix.saas_platform.model.Company;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.AssignmentRepository;
import com.kodvix.saas_platform.repository.CompanyRepository;
import com.kodvix.saas_platform.repository.EmployeeRepository;
import com.kodvix.saas_platform.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyFinancialService {

    private final CompanyRepository companyRepository;
    private final ProjectRepository projectRepository;
    private final AssignmentRepository assignmentRepository;
    private final EmployeeRepository employeeRepository;

    public CompanyFinancialSummary getSummary(
            UUID companyId, User requestingUser) {

        // validate access
        boolean isAdmin = requestingUser.getRole()
                .name().equals("ADMIN");
        boolean isAgentOfCompany =
                requestingUser.getCompanyId() != null
                        && requestingUser.getCompanyId()
                        .equals(companyId);

        if (!isAdmin && !isAgentOfCompany) {
            throw new RuntimeException(
                    "Access denied to this company");
        }

        // fetch company
        Company company = companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"));

        // financial calculations
        // single DB query each — no loops
        BigDecimal totalRevenue = projectRepository
                .sumRevenueByCompanyId(companyId);

        BigDecimal totalExpense = assignmentRepository
                .sumExpenseByCompanyId(companyId);

        BigDecimal netProfit = totalRevenue
                .subtract(totalExpense);

        String profitStatus = netProfit
                .compareTo(BigDecimal.ZERO) >= 0
                ? "PROFIT" : "LOSS";

        // counts
        long totalProjects = projectRepository
                .countByCompanyId(companyId);

        long totalEmployees = employeeRepository
                .findByCompanyId(companyId).size();

        // breakdown by project type
        List<ProjectTypeSummary> breakdown =
                Arrays.stream(ProjectType.values())
                        .map(type -> {
                            BigDecimal revenue =
                                    projectRepository
                                            .sumRevenueByCompanyIdAndProjectType(
                                                    companyId, type);
                            long count = projectRepository
                                    .findByCompanyId(companyId)
                                    .stream()
                                    .filter(p -> p.getProjectType()
                                            == type)
                                    .count();
                            return ProjectTypeSummary.builder()
                                    .projectType(type.name())
                                    .projectCount(count)
                                    .totalRevenue(revenue)
                                    .build();
                        })
                        .collect(Collectors.toList());

        return CompanyFinancialSummary.builder()
                .companyId(companyId)
                .companyName(company.getName())
                .totalProjects(totalProjects)
                .totalEmployees(totalEmployees)
                .totalRevenue(totalRevenue)
                .totalExpense(totalExpense)
                .netProfit(netProfit)
                .profitStatus(profitStatus)
                .revenueByProjectType(breakdown)
                .build();
    }
}
