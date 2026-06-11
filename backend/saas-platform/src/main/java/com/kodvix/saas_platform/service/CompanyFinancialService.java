package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.response.CompanyFinancialSummary;
import com.kodvix.saas_platform.dto.response.MonthlyFinancialSummary;
import com.kodvix.saas_platform.dto.response.ProjectTypeSummary;
import com.kodvix.saas_platform.enums.ProjectType;
import com.kodvix.saas_platform.model.Company;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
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
    private final CompanyExpenseRepository companyExpenseRepository;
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

        // total employee monthly payroll (sum of all monthly salaries)
        BigDecimal employeeExpense =
                employeeRepository
                        .sumSalariesByCompanyId(companyId);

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

        // monthly breakdown (last 6 months)
        List<MonthlyFinancialSummary> monthlyBreakdown = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy");
        LocalDateTime now = LocalDateTime.now();

        List<com.kodvix.saas_platform.model.Project> allProjects = projectRepository.findByCompanyId(companyId);

        for (int i = 5; i >= 0; i--) {
            LocalDateTime start = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime end = start.plusMonths(1).minusNanos(1);
            java.time.LocalDate mStart = start.toLocalDate();
            java.time.LocalDate mEnd = end.toLocalDate();

            BigDecimal monthlyRevenue = BigDecimal.ZERO;

            for (com.kodvix.saas_platform.model.Project p : allProjects) {
                java.time.LocalDate pStart = p.getStartDate() != null ? p.getStartDate() : p.getCreatedAt().toLocalDate();
                java.time.LocalDate pEnd = p.getEndDate() != null ? p.getEndDate() : pStart.plusMonths(3);

                // Check overlap
                if (!(pStart.isAfter(mEnd) || pEnd.isBefore(mStart))) {
                    long totalProjectMonths = ChronoUnit.MONTHS.between(pStart.withDayOfMonth(1), pEnd.withDayOfMonth(1)) + 1;
                    if (totalProjectMonths <= 0) totalProjectMonths = 1;

                    BigDecimal monthlyPortion = p.getActualRevenue()
                            .divide(BigDecimal.valueOf(totalProjectMonths), 2, RoundingMode.HALF_UP);
                    
                    monthlyRevenue = monthlyRevenue.add(monthlyPortion);
                }
            }
            
            // Distributed costing for monthly: Use total monthly payroll
            BigDecimal monthlyEmployeeExpense = employeeRepository.sumSalariesByCompanyId(companyId);
            
            BigDecimal monthlyInfraExpense = companyExpenseRepository.sumExpenseByCompanyIdAndCreatedAtBetween(companyId, start, end);
            
            BigDecimal totalMonthlyExpense = monthlyEmployeeExpense.add(monthlyInfraExpense);
            BigDecimal monthlyProfit = monthlyRevenue.subtract(totalMonthlyExpense);

            monthlyBreakdown.add(MonthlyFinancialSummary.builder()
                    .month(start.format(formatter))
                    .revenue(monthlyRevenue)
                    .expense(totalMonthlyExpense)
                    .profit(monthlyProfit)
                    .build());
        }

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
                .monthlyBreakdown(monthlyBreakdown)
                .build();
    }
}
