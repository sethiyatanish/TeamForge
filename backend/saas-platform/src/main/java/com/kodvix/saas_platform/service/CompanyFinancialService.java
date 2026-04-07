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
    private final CompanyExpenseService companyExpenseService;

    public CompanyFinancialSummary getSummary(
            UUID companyId, User requestingUser) {

        // validate access
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        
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

        // total revenue — single DB query
        BigDecimal totalRevenue = projectRepository
                .sumRevenueByCompanyId(companyId);

        // employee expense from assignments
        BigDecimal employeeExpense =
                assignmentRepository
                        .sumExpenseByCompanyId(companyId);

        // infrastructure expense
        // from company_expenses table
        BigDecimal infraExpense =
                companyExpenseService
                        .getTotalInfraExpense(companyId);

        // total expense = both combined
        BigDecimal totalExpense = employeeExpense
                .add(infraExpense);

        // net profit
        BigDecimal netProfit = totalRevenue
                .subtract(totalExpense);

        // profit status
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
                                                    companyId,
                                                    type);
                            long count = projectRepository
                                    .findByCompanyId(companyId)
                                    .stream()
                                    .filter(p ->
                                            p.getProjectType()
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
                .employeeExpense(employeeExpense)
                .infraExpense(infraExpense)
                .totalExpense(totalExpense)
                .netProfit(netProfit)
                .profitStatus(profitStatus)
                .revenueByProjectType(breakdown)
                .build();
    }
}
