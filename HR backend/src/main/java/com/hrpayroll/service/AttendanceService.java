package com.hrpayroll.service;

import com.hrpayroll.dto.AttendanceRequest;
import com.hrpayroll.dto.AttendanceResponse;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceService {

    AttendanceResponse checkIn(Long employeeId);

    AttendanceResponse checkOut(Long employeeId);

    List<AttendanceResponse> getDailyAttendance(LocalDate date);

    List<AttendanceResponse> getMonthlyAttendance(Long employeeId, int year, int month);

    AttendanceResponse addOrUpdateAttendance(AttendanceRequest request);
}
