package com.hrpayroll.controller;

import com.hrpayroll.dto.ApiResponse;
import com.hrpayroll.dto.LeaveBalanceResponse;
import com.hrpayroll.dto.LeaveRequest;
import com.hrpayroll.dto.LeaveResponse;
import com.hrpayroll.entity.User;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.service.LeaveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/leaves")
@RequiredArgsConstructor
@Tag(name = "Leave Management", description = "Endpoints for leave applications, status updates, and balances.")
@SecurityRequirement(name = "Bearer Authentication")
public class LeaveController {

    private final LeaveService leaveService;

    @PostMapping("/apply")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Apply for a leave")
    public ResponseEntity<ApiResponse<LeaveResponse>> applyLeave(@Valid @RequestBody LeaveRequest request) {
        Long employeeId = getLoggedInEmployeeId();
        LeaveResponse response = leaveService.applyLeave(employeeId, request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Leave application submitted successfully"));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Approve a pending leave (Admin/HR only)")
    public ResponseEntity<ApiResponse<LeaveResponse>> approveLeave(@PathVariable Long id) {
        Long approverId = getLoggedInEmployeeId();
        LeaveResponse response = leaveService.approveLeave(id, approverId);
        return ResponseEntity.ok(ApiResponse.success(response, "Leave approved successfully"));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Reject a pending leave (Admin/HR only)")
    public ResponseEntity<ApiResponse<LeaveResponse>> rejectLeave(@PathVariable Long id) {
        Long approverId = getLoggedInEmployeeId();
        LeaveResponse response = leaveService.rejectLeave(id, approverId);
        return ResponseEntity.ok(ApiResponse.success(response, "Leave rejected successfully"));
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Get leave history for employee", description = "If employeeId is not specified, returns history for currently logged-in employee.")
    public ResponseEntity<ApiResponse<List<LeaveResponse>>> getLeaveHistory(@RequestParam(required = false) Long employeeId) {
        Long targetId = (employeeId != null) ? employeeId : getLoggedInEmployeeId();
        List<LeaveResponse> response = leaveService.getEmployeeLeaveHistory(targetId);
        return ResponseEntity.ok(ApiResponse.success(response, "Leave history fetched successfully"));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Get all pending leave requests (Admin/HR only)")
    public ResponseEntity<ApiResponse<List<LeaveResponse>>> getPendingLeaves() {
        List<LeaveResponse> response = leaveService.getAllPendingLeaves();
        return ResponseEntity.ok(ApiResponse.success(response, "Pending leaves list fetched successfully"));
    }

    @GetMapping("/balances")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE')")
    @Operation(summary = "Get leave balances", description = "If employeeId is not specified, returns balances for currently logged-in employee.")
    public ResponseEntity<ApiResponse<List<LeaveBalanceResponse>>> getLeaveBalances(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) Integer year) {
        Long targetId = (employeeId != null) ? employeeId : getLoggedInEmployeeId();
        int targetYear = (year != null) ? year : LocalDateTime.now().getYear();

        List<LeaveBalanceResponse> response = leaveService.getEmployeeLeaveBalances(targetId, targetYear);
        return ResponseEntity.ok(ApiResponse.success(response, "Leave balances fetched successfully"));
    }

    private Long getLoggedInEmployeeId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof User user) {
            if (user.getEmployee() != null) {
                return user.getEmployee().getId();
            }
        }
        throw new BadRequestException("Current user account does not have a linked employee profile");
    }
}
