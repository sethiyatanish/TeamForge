package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.enums.ProjectType;
import com.kodvix.saas_platform.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface ProjectRepository
        extends JpaRepository<Project, UUID> {
    List<Project> findByCompanyId(UUID companyId);

    //sum all revenue for a company
    @Query("SELECT COALESCE(SUM(p.actualRevenue), 0) " +
            "FROM Project p WHERE p.companyId = :companyId")
    BigDecimal sumRevenueByCompanyId(
            @Param("companyId") UUID companyId);

    @Query("SELECT COALESCE(SUM(p.actualRevenue), 0) FROM Project p WHERE p.companyId = :companyId AND p.createdAt BETWEEN :start AND :end")
    BigDecimal sumRevenueByCompanyIdAndCreatedAtBetween(@Param("companyId") UUID companyId, @Param("start") java.time.LocalDateTime start, @Param("end") java.time.LocalDateTime end);

    //count projects per company
    long countByCompanyId(UUID companyId);

    //sum revenue by project type
    @Query("SELECT COALESCE(SUM(p.actualRevenue), 0) " +
            "FROM Project p WHERE p.companyId = :companyId " +
            "AND p.projectType = :projectType")
    BigDecimal sumRevenueByCompanyIdAndProjectType(
            @Param("companyId") UUID companyId,
            @Param("projectType") ProjectType projectType);
}
