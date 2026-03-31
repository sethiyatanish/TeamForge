package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProjectTypeSummary {
    private String projectType;
    private long projectCount;
    private BigDecimal totalRevenue;
}
