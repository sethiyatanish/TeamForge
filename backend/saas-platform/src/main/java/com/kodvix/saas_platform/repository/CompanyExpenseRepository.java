package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.model.CompanyExpense;
import org.springframework.data.jpa.repository
        .JpaRepository;
import org.springframework.data.jpa.repository
        .Query;
import org.springframework.data.repository.query
        .Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface CompanyExpenseRepository
        extends JpaRepository<CompanyExpense, UUID> {

    List<CompanyExpense> findByCompanyId(
            UUID companyId);

    @Query("SELECT COALESCE(SUM(e.amount), 0) " +
            "FROM CompanyExpense e " +
            "WHERE e.companyId = :companyId")
    BigDecimal sumExpenseByCompanyId(
            @Param("companyId") UUID companyId);
}
