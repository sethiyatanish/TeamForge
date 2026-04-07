package com.kodvix.saas_platform.dto.response;

import com.kodvix.saas_platform.enums.ExpenseCategory;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ExpenseResponse {
    private UUID id;
    private UUID companyId;
    private ExpenseCategory category;
    private String description;
    private BigDecimal amount;
    private LocalDate expenseDate;
    private UUID addedBy;
    private LocalDateTime createdAt;
}
