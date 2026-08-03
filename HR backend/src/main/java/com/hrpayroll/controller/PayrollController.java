package com.hrpayroll.controller;

import com.hrpayroll.dto.ApiResponse;
import com.hrpayroll.dto.PayrollRequest;
import com.hrpayroll.dto.PayrollResponse;
import com.hrpayroll.service.PayrollService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/payroll")
@RequiredArgsConstructor
@Tag(name = "Payroll Management", description = "Endpoints for calculating salaries, tracking payments, and downloading payslip PDFs.")
@SecurityRequirement(name = "Bearer Authentication")
public class PayrollController {

    private final PayrollService payrollService;

    @PostMapping("/calculate")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Calculate payroll for an employee (Admin/HR only)")
    public ResponseEntity<ApiResponse<PayrollResponse>> calculatePayroll(
            @Valid @RequestBody PayrollRequest request) {
        PayrollResponse response = payrollService.calculatePayroll(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Payroll calculated successfully"));
    }

    @PostMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Mark payroll record as PAID (Admin/HR only)")
    public ResponseEntity<ApiResponse<PayrollResponse>> markAsPaid(@PathVariable Long id) {
        PayrollResponse response = payrollService.markAsPaid(id);
        return ResponseEntity.ok(ApiResponse.success(response, "Salary marked as PAID successfully"));
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Get payroll history for an employee")
    public ResponseEntity<ApiResponse<List<PayrollResponse>>> getEmployeePayrolls(@PathVariable Long employeeId) {
        List<PayrollResponse> response = payrollService.getEmployeePayrolls(employeeId);
        return ResponseEntity.ok(ApiResponse.success(response, "Payroll records fetched successfully"));
    }

    @GetMapping("/period")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Get payrolls by period range (Admin/HR only)")
    public ResponseEntity<ApiResponse<List<PayrollResponse>>> getPayrollsByPeriod(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        List<PayrollResponse> response = payrollService.getPayrollsByPeriod(start, end);
        return ResponseEntity.ok(ApiResponse.success(response, "Payroll records for period fetched successfully"));
    }

    @GetMapping("/{id}/payslip")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Download payslip as a PDF document")
    public ResponseEntity<byte[]> downloadPayslip(@PathVariable Long id) {
        byte[] pdfBytes = payrollService.generatePayslipPdf(id);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "payslip_" + id + ".pdf");
        headers.setContentLength(pdfBytes.length);

        return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
    }
}
