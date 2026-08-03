package com.hrpayroll.controller;

import com.hrpayroll.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
@Tag(name = "Reports APIs", description = "Endpoints for downloading HR, Attendance, and Payroll CSV reports.")
@SecurityRequirement(name = "Bearer Authentication")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/employees")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Download Employee Report in CSV format (Admin/HR only)")
    public ResponseEntity<byte[]> getEmployeeReport() {
        byte[] csvBytes = reportService.generateEmployeeReportCsv();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "employee_report_" + LocalDate.now() + ".csv");
        headers.setContentLength(csvBytes.length);

        return new ResponseEntity<>(csvBytes, headers, HttpStatus.OK);
    }

    @GetMapping("/attendance")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Download Daily Attendance Report in CSV format (Admin/HR only)")
    public ResponseEntity<byte[]> getAttendanceReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        byte[] csvBytes = reportService.generateAttendanceReportCsv(date);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "attendance_report_" + date + ".csv");
        headers.setContentLength(csvBytes.length);

        return new ResponseEntity<>(csvBytes, headers, HttpStatus.OK);
    }

    @GetMapping("/payroll")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Download Payroll Period Report in CSV format (Admin/HR only)")
    public ResponseEntity<byte[]> getPayrollReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        byte[] csvBytes = reportService.generatePayrollReportCsv(start, end);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "payroll_report_" + start + "_to_" + end + ".csv");
        headers.setContentLength(csvBytes.length);

        return new ResponseEntity<>(csvBytes, headers, HttpStatus.OK);
    }
}
