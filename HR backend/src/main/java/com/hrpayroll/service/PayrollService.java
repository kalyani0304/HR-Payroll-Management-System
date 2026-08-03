package com.hrpayroll.service;

import com.hrpayroll.dto.PayrollRequest;
import com.hrpayroll.dto.PayrollResponse;

import java.time.LocalDate;
import java.util.List;

public interface PayrollService {

    PayrollResponse calculatePayroll(PayrollRequest request);

    PayrollResponse markAsPaid(Long payrollId);

    List<PayrollResponse> getEmployeePayrolls(Long employeeId);

    List<PayrollResponse> getPayrollsByPeriod(LocalDate start, LocalDate end);

    byte[] generatePayslipPdf(Long payrollId);
}
