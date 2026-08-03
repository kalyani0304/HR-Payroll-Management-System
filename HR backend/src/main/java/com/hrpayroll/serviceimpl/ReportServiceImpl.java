package com.hrpayroll.serviceimpl;

import com.hrpayroll.entity.Attendance;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.entity.Payroll;
import com.hrpayroll.repository.AttendanceRepository;
import com.hrpayroll.repository.EmployeeRepository;
import com.hrpayroll.repository.PayrollRepository;
import com.hrpayroll.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportServiceImpl implements ReportService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final PayrollRepository payrollRepository;

    @Override
    public byte[] generateEmployeeReportCsv() {
        log.info("Generating Employee Report CSV");
        List<Employee> employees = employeeRepository.findAll();

        StringBuilder csv = new StringBuilder();
        csv.append("Employee ID,First Name,Last Name,Email,Phone,Hire Date,Job Title,Base Salary,Status,Department\n");

        for (Employee emp : employees) {
            csv.append(emp.getId()).append(",")
               .append(escapeSpecialCharacters(emp.getFirstName())).append(",")
               .append(escapeSpecialCharacters(emp.getLastName())).append(",")
               .append(escapeSpecialCharacters(emp.getEmail())).append(",")
               .append(escapeSpecialCharacters(emp.getPhone() != null ? emp.getPhone() : "")).append(",")
               .append(emp.getHireDate()).append(",")
               .append(escapeSpecialCharacters(emp.getJobTitle() != null ? emp.getJobTitle() : "")).append(",")
               .append(emp.getSalary()).append(",")
               .append(emp.getStatus().name()).append(",")
               .append(escapeSpecialCharacters(emp.getDepartment() != null ? emp.getDepartment().getName() : "Unassigned"))
               .append("\n");
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Override
    public byte[] generateAttendanceReportCsv(LocalDate date) {
        log.info("Generating Attendance Report CSV for date: {}", date);
        List<Attendance> attendances = attendanceRepository.findByDate(date);

        StringBuilder csv = new StringBuilder();
        csv.append("Attendance ID,Date,Employee ID,Employee Name,Check In,Check Out,Status\n");

        for (Attendance att : attendances) {
            String empName = att.getEmployee().getFirstName() + " " + att.getEmployee().getLastName();
            csv.append(att.getId()).append(",")
               .append(att.getDate()).append(",")
               .append(att.getEmployee().getId()).append(",")
               .append(escapeSpecialCharacters(empName)).append(",")
               .append(att.getCheckIn() != null ? att.getCheckIn().toString() : "").append(",")
               .append(att.getCheckOut() != null ? att.getCheckOut().toString() : "").append(",")
               .append(att.getStatus().name())
               .append("\n");
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Override
    public byte[] generatePayrollReportCsv(LocalDate start, LocalDate end) {
        log.info("Generating Payroll Report CSV for period: {} to {}", start, end);
        List<Payroll> payrolls = payrollRepository.findByPayPeriodStartAndPayPeriodEnd(start, end);

        StringBuilder csv = new StringBuilder();
        csv.append("Payroll ID,Employee ID,Employee Name,Period Start,Period End,Base Salary,Bonus,Deductions,Tax,Net Salary,Status,Paid Date\n");

        for (Payroll p : payrolls) {
            String empName = p.getEmployee().getFirstName() + " " + p.getEmployee().getLastName();
            csv.append(p.getId()).append(",")
               .append(p.getEmployee().getId()).append(",")
               .append(escapeSpecialCharacters(empName)).append(",")
               .append(p.getPayPeriodStart()).append(",")
               .append(p.getPayPeriodEnd()).append(",")
               .append(p.getBaseSalary()).append(",")
               .append(p.getBonus()).append(",")
               .append(p.getDeductions()).append(",")
               .append(p.getTax()).append(",")
               .append(p.getNetSalary()).append(",")
               .append(p.getStatus().name()).append(",")
               .append(p.getPaidDate() != null ? p.getPaidDate().toString() : "")
               .append("\n");
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String escapeSpecialCharacters(String data) {
        if (data == null) {
            return "";
        }
        String escapedData = data.replaceAll("\\R", " ");
        if (escapedData.contains(",") || escapedData.contains("\"") || escapedData.contains("'")) {
            escapedData = escapedData.replace("\"", "\"\"");
            escapedData = "\"" + escapedData + "\"";
        }
        return escapedData;
    }
}
