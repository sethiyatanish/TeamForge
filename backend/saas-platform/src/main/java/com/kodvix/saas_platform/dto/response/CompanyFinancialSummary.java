package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CompanyFinancialSummary {

    private UUID companyId;
    private String companyName;

    // overall numbers
    private long totalProjects;
    private long totalEmployees;

    // financial numbers
    private BigDecimal totalRevenue;
    private BigDecimal employeeExpense;
    private BigDecimal infraExpense;
    private BigDecimal totalExpense;
    private BigDecimal netProfit;

    // status
    private String profitStatus;

    // breakdown by project type
    private List<ProjectTypeSummary>
            revenueByProjectType;

    // monthly report
    private List<MonthlyFinancialSummary> monthlyBreakdown;
}
