package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProjectFinancialsResponse {
    private UUID projectId;
    private String projectName;
    private String projectType;
    private BigDecimal actualRevenue;
    private BigDecimal totalExpense;
    private BigDecimal netProfit;
    private List<AssignmentResponse> assignments;
    private List<ProjectExpenseResponse> projectExpenses;
}
