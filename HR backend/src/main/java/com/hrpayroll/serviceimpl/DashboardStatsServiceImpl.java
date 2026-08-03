package com.hrpayroll.serviceimpl;

import com.hrpayroll.dto.DashboardStatsResponse;
import com.hrpayroll.entity.AttendanceStatus;
import com.hrpayroll.entity.EmployeeStatus;
import com.hrpayroll.entity.LeaveStatus;
import com.hrpayroll.entity.PayrollStatus;
import com.hrpayroll.repository.*;
import com.hrpayroll.service.DashboardStatsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardStatsServiceImpl implements DashboardStatsService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final PayrollRepository payrollRepository;

    @Override
    public DashboardStatsResponse getDashboardStats() {
        log.info("Generating dashboard statistics");

        LocalDate today = LocalDate.now();

        // 1. Total active employees
        long totalEmployees = employeeRepository.countByStatus(EmployeeStatus.ACTIVE);

        // 2. Total departments
        long totalDepartments = departmentRepository.count();

        // 3. Present employees today (PRESENT + LATE + HALF_DAY)
        long presentCount = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.PRESENT);
        long lateCount = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.LATE);
        long halfDayCount = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.HALF_DAY);
        long presentEmployees = presentCount + lateCount + halfDayCount;

        // 4. Absent employees today
        long absentEmployees = attendanceRepository.countByDateAndStatus(today, AttendanceStatus.ABSENT);

        // 5. Employees on leave today (approved)
        long employeesOnLeave = leaveRepository.countByStartDateLessThanEqualAndEndDateGreaterThanEqualAndStatus(today, today, LeaveStatus.APPROVED);

        // 6. Monthly salary expense (sum net salaries paid this month)
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate endOfMonth = today.with(TemporalAdjusters.lastDayOfMonth());
        BigDecimal monthlyExpense = payrollRepository.sumNetSalaryByPaidDateBetweenAndStatus(
                startOfMonth,
                endOfMonth,
                PayrollStatus.PAID
        );

        return DashboardStatsResponse.builder()
                .totalEmployees(totalEmployees)
                .totalDepartments(totalDepartments)
                .presentEmployees(presentEmployees)
                .absentEmployees(absentEmployees)
                .employeesOnLeave(employeesOnLeave)
                .monthlySalaryExpense(monthlyExpense != null ? monthlyExpense : BigDecimal.ZERO)
                .build();
    }
}
