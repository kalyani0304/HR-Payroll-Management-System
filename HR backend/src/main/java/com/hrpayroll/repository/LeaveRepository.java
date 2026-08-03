package com.hrpayroll.repository;

import com.hrpayroll.entity.Leave;
import com.hrpayroll.entity.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Long> {

    List<Leave> findByEmployeeId(Long employeeId);

    List<Leave> findByStatus(LeaveStatus status);

    long countByStatus(LeaveStatus status);

    // Count leaves active on a specific date (e.g. today)
    long countByStartDateLessThanEqualAndEndDateGreaterThanEqualAndStatus(LocalDate date, LocalDate date2, LeaveStatus status);
}
