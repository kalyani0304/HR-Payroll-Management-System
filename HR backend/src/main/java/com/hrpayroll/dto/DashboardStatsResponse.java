package com.hrpayroll.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    private long totalEmployees;
    private long totalDepartments;
    private long presentEmployees;
    private long absentEmployees;
    private long employeesOnLeave;
    private BigDecimal monthlySalaryExpense;
}
