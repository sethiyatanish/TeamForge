package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.model.ProjectExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface ProjectExpenseRepository extends JpaRepository<ProjectExpense, UUID> {
    List<ProjectExpense> findByProjectId(UUID projectId);
    
    @Query("SELECT COALESCE(SUM(pe.amount), 0) FROM ProjectExpense pe WHERE pe.projectId = :projectId")
    BigDecimal sumByProjectId(@Param("projectId") UUID projectId);
}
