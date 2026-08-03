package com.hrpayroll.controller;

import com.hrpayroll.dto.ApiResponse;
import com.hrpayroll.dto.DashboardStatsResponse;
import com.hrpayroll.service.DashboardStatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard APIs", description = "Endpoints for retrieving system KPIs and analytics metrics.")
@SecurityRequirement(name = "Bearer Authentication")
public class DashboardStatsController {

    private final DashboardStatsService dashboardStatsService;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_HR')")
    @Operation(summary = "Get HR & Payroll Dashboard Statistics (Admin/HR only)", description = "Fetches total employee count, present/absent employees, leave status counts, and current month payroll expenses.")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        DashboardStatsResponse response = dashboardStatsService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success(response, "Dashboard statistics fetched successfully"));
    }
}
