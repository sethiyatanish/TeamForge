package com.kodvix.saas_platform.dto.response;

import com.kodvix.saas_platform.enums.ProjectStatus;
import com.kodvix.saas_platform.enums.ProjectType;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProjectResponse {
    private UUID id;
    private UUID companyId;
    private String name;
    private String description;
    private java.time.LocalDate startDate;
    private java.time.LocalDate endDate;
    private ProjectType projectType;
    private BigDecimal actualRevenue;
    private ProjectStatus status;
    private UUID createdBy;
    private LocalDateTime createdAt;
    private List<String> assignedEmployees;
}