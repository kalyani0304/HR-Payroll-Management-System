package com.hrpayroll.service;

import java.time.LocalDate;

public interface ReportService {

    byte[] generateEmployeeReportCsv();

    byte[] generateAttendanceReportCsv(LocalDate date);

    byte[] generatePayrollReportCsv(LocalDate start, LocalDate end);
}
