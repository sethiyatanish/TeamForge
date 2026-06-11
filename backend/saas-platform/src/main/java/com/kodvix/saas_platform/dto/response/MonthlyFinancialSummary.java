package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MonthlyFinancialSummary {
    private String month; // e.g., "Jan 2024"
    private BigDecimal revenue;
    private BigDecimal expense;
    private BigDecimal profit;
}
