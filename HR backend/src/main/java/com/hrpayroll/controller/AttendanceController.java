package com.hrpayroll.controller;

import com.hrpayroll.dto.ApiResponse;
import com.hrpayroll.dto.AttendanceRequest;
import com.hrpayroll.dto.AttendanceResponse;
import com.hrpayroll.entity.User;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/attendance")
@RequiredArgsConstructor
@Tag(name = "Attendance Management", description = "Endpoints for employee check-in/check-out and attendance histories.")
@SecurityRequirement(name = "Bearer Authentication")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/check-in")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Mark check-in for an employee", description = "If employeeId is not specified, checks in the currently authenticated employee. Admins/HR can specify an employeeId.")
    public ResponseEntity<ApiResponse<AttendanceResponse>> checkIn(@RequestParam(required = false) Long employeeId) {
        Long resolvedId = resolveEmployeeId(employeeId);
        AttendanceResponse response = attendanceService.checkIn(resolvedId);
        return ResponseEntity.ok(ApiResponse.success(response, "Checked in successfully"));
    }

    @PostMapping("/check-out")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Mark check-out for an employee", description = "If employeeId is not specified, checks out the currently authenticated employee. Admins/HR can specify an employeeId.")
    public ResponseEntity<ApiResponse<AttendanceResponse>> checkOut(@RequestParam(required = false) Long employeeId) {
        Long resolvedId = resolveEmployeeId(employeeId);
        AttendanceResponse response = attendanceService.checkOut(resolvedId);
        return ResponseEntity.ok(ApiResponse.success(response, "Checked out successfully"));
    }

    @GetMapping("/daily")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Get daily attendance records (Admin/HR only)")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getDailyAttendance(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AttendanceResponse> response = attendanceService.getDailyAttendance(date);
        return ResponseEntity.ok(ApiResponse.success(response, "Daily attendance fetched successfully"));
    }

    @GetMapping("/monthly/{employeeId}")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Get monthly attendance records for an employee")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getMonthlyAttendance(
            @PathVariable Long employeeId,
            @RequestParam int year,
            @RequestParam int month) {
        List<AttendanceResponse> response = attendanceService.getMonthlyAttendance(employeeId, year, month);
        return ResponseEntity.ok(ApiResponse.success(response, "Monthly attendance fetched successfully"));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Add or update attendance records manually (Admin/HR only)")
    public ResponseEntity<ApiResponse<AttendanceResponse>> addOrUpdateAttendance(
            @Valid @RequestBody AttendanceRequest request) {
        AttendanceResponse response = attendanceService.addOrUpdateAttendance(request);
        return ResponseEntity.ok(ApiResponse.success(response, "Attendance record saved successfully"));
    }

    private Long resolveEmployeeId(Long employeeId) {
        if (employeeId != null) {
            return employeeId;
        }
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof User user) {
            if (user.getEmployee() != null) {
                return user.getEmployee().getId();
            }
        }
        throw new BadRequestException("Employee ID is required for this account type");
    }
}
