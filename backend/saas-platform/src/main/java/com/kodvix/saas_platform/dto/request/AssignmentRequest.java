package com.kodvix.saas_platform.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.UUID;

@Data
public class AssignmentRequest {

    @NotNull(message = "Employee ID is required")
    private UUID employeeId;

    @NotNull(message = "Months worked is required")
    @Min(value = 1,
            message = "Months worked must be at least 1")
    private Integer monthsWorked;
}