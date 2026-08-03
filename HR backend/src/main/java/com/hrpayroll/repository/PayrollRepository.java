package com.hrpayroll.repository;

import com.hrpayroll.entity.Payroll;
import com.hrpayroll.entity.PayrollStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, Long> {

    List<Payroll> findByEmployeeId(Long employeeId);

    Optional<Payroll> findByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(Long employeeId, LocalDate start, LocalDate end);

    List<Payroll> findByPayPeriodStartAndPayPeriodEnd(LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(p.netSalary), 0) FROM Payroll p WHERE p.paidDate BETWEEN :start AND :end AND p.status = :status")
    BigDecimal sumNetSalaryByPaidDateBetweenAndStatus(@Param("start") LocalDate start, @Param("end") LocalDate end, @Param("status") PayrollStatus status);
}
