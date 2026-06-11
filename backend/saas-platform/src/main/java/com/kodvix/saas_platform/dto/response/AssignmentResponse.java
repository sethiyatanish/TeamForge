package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AssignmentResponse {
    private UUID id;
    private UUID projectId;
    private UUID employeeId;
    private String employeeName;
    private BigDecimal monthlySalary;
    private Integer monthsWorked;
    private BigDecimal totalExpense;
    private LocalDateTime assignedAt;
}
