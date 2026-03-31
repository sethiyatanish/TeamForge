package com.kodvix.saas_platform.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class EmployeeRequest {

    @NotBlank(message = "Employee name is required")
    private String name;

    @NotBlank(message = "Role is required")
    private String role;

    @NotNull(message = "Monthly salary is required")
    @DecimalMin(value = "0.0", inclusive = false,
            message = "Salary must be greater than 0")
    private BigDecimal monthlySalary;
}
