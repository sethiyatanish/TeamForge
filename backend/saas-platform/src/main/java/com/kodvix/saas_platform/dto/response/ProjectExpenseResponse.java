package com.kodvix.saas_platform.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
public class ProjectExpenseResponse {
    private UUID id;
    private UUID projectId;
    private String description;
    private BigDecimal amount;
    private LocalDate expenseDate;
}
