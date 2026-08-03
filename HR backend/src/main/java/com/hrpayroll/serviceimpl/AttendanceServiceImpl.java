package com.hrpayroll.serviceimpl;

import com.hrpayroll.config.AttendanceMapper;
import com.hrpayroll.dto.AttendanceRequest;
import com.hrpayroll.dto.AttendanceResponse;
import com.hrpayroll.entity.Attendance;
import com.hrpayroll.entity.AttendanceStatus;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.exception.ResourceNotFoundException;
import com.hrpayroll.repository.AttendanceRepository;
import com.hrpayroll.repository.EmployeeRepository;
import com.hrpayroll.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceMapper attendanceMapper;

    private static final LocalTime START_TIME_LIMIT = LocalTime.of(9, 15); // Check-ins after 9:15 AM are LATE

    @Override
    @Transactional
    public AttendanceResponse checkIn(Long employeeId) {
        log.info("Check-in request for employee ID: {}", employeeId);
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        LocalDate today = LocalDate.now();
        Optional<Attendance> existingAttendance = attendanceRepository.findByEmployeeIdAndDate(employeeId, today);
        if (existingAttendance.isPresent()) {
            throw new BadRequestException("You have already checked in for today");
        }

        LocalTime now = LocalTime.now();
        AttendanceStatus status = now.isAfter(START_TIME_LIMIT) ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

        Attendance attendance = Attendance.builder()
                .employee(employee)
                .date(today)
                .checkIn(now)
                .status(status)
                .build();

        Attendance saved = attendanceRepository.save(attendance);
        return attendanceMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public AttendanceResponse checkOut(Long employeeId) {
        log.info("Check-out request for employee ID: {}", employeeId);
        LocalDate today = LocalDate.now();

        Attendance attendance = attendanceRepository.findByEmployeeIdAndDate(employeeId, today)
                .orElseThrow(() -> new BadRequestException("No check-in record found for today. Please check in first."));

        if (attendance.getCheckOut() != null) {
            throw new BadRequestException("You have already checked out for today");
        }

        LocalTime checkOutTime = LocalTime.now();
        attendance.setCheckOut(checkOutTime);

        // Determine if working hours are less than 4 hours for HALF_DAY
        if (attendance.getCheckIn() != null) {
            long workMinutes = Duration.between(attendance.getCheckIn(), checkOutTime).toMinutes();
            if (workMinutes < 240) { // 4 hours
                attendance.setStatus(AttendanceStatus.HALF_DAY);
            }
        }

        Attendance saved = attendanceRepository.save(attendance);
        return attendanceMapper.toResponse(saved);
    }

    @Override
    public List<AttendanceResponse> getDailyAttendance(LocalDate date) {
        log.info("Fetching daily attendance for date: {}", date);
        return attendanceRepository.findByDate(date).stream()
                .map(attendanceMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<AttendanceResponse> getMonthlyAttendance(Long employeeId, int year, int month) {
        log.info("Fetching monthly attendance for employee ID: {}, year: {}, month: {}", employeeId, year, month);
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate start = yearMonth.atDay(1);
        LocalDate end = yearMonth.atEndOfMonth();

        return attendanceRepository.findByEmployeeIdAndDateBetween(employeeId, start, end).stream()
                .map(attendanceMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AttendanceResponse addOrUpdateAttendance(AttendanceRequest request) {
        log.info("Admin add/update attendance for employee ID: {}, date: {}", request.getEmployeeId(), request.getDate());
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        Optional<Attendance> existing = attendanceRepository.findByEmployeeIdAndDate(request.getEmployeeId(), request.getDate());
        Attendance attendance;

        if (existing.isPresent()) {
            attendance = existing.get();
            attendance.setCheckIn(request.getCheckIn());
            attendance.setCheckOut(request.getCheckOut());
            attendance.setStatus(request.getStatus());
        } else {
            attendance = attendanceMapper.toEntity(request);
            attendance.setEmployee(employee);
        }

        Attendance saved = attendanceRepository.save(attendance);
        return attendanceMapper.toResponse(saved);
    }
}
