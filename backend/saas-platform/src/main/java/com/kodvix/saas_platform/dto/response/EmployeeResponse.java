package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class EmployeeResponse {
    private UUID id;
    private UUID companyId;
    private String name;
    private String email;
    private String phoneNumber;
    private String role;
    private String department;
    private LocalDateTime joiningDate;
    private String address;
    private BigDecimal monthlySalary;
    private LocalDateTime createdAt;
}
