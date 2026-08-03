package com.hrpayroll.serviceimpl;

import com.hrpayroll.config.LeaveBalanceMapper;
import com.hrpayroll.config.LeaveMapper;
import com.hrpayroll.dto.LeaveBalanceResponse;
import com.hrpayroll.dto.LeaveRequest;
import com.hrpayroll.dto.LeaveResponse;
import com.hrpayroll.entity.*;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.exception.ResourceNotFoundException;
import com.hrpayroll.repository.EmployeeRepository;
import com.hrpayroll.repository.LeaveBalanceRepository;
import com.hrpayroll.repository.LeaveRepository;
import com.hrpayroll.service.LeaveService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveServiceImpl implements LeaveService {

    private final LeaveRepository leaveRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveMapper leaveMapper;
    private final LeaveBalanceMapper leaveBalanceMapper;

    @Override
    @Transactional
    public LeaveResponse applyLeave(Long employeeId, LeaveRequest request) {
        log.info("Applying leave for employee ID: {}", employeeId);
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        long requestedDays = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1;
        if (requestedDays <= 0) {
            throw new BadRequestException("Invalid leave dates: Start date must be before or equal to End date.");
        }

        int year = request.getStartDate().getYear();

        // Validate Leave Balance
        LeaveBalance balance = leaveBalanceRepository.findByEmployeeIdAndLeaveTypeAndYear(employeeId, request.getLeaveType(), year)
                .orElseThrow(() -> new BadRequestException("Leave balance not initialized for type: " + request.getLeaveType()));

        int remaining = balance.getAllocated() - balance.getUsed();
        if (request.getLeaveType() != LeaveType.UNPAID && remaining < requestedDays) {
            throw new BadRequestException("Insufficient leave balance. Remaining: " + remaining + ", Requested: " + requestedDays);
        }

        Leave leave = leaveMapper.toEntity(request);
        leave.setEmployee(employee);
        leave.setStatus(LeaveStatus.PENDING);

        Leave saved = leaveRepository.save(leave);
        return leaveMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public LeaveResponse approveLeave(Long leaveId, Long approverEmployeeId) {
        log.info("Approving leave ID: {} by approver: {}", leaveId, approverEmployeeId);

        Leave leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Leave request has already been processed");
        }

        Employee approver = employeeRepository.findById(approverEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Approver not found"));

        long days = ChronoUnit.DAYS.between(leave.getStartDate(), leave.getEndDate()) + 1;
        int year = leave.getStartDate().getYear();

        // Deduct from Leave Balance
        LeaveBalance balance = leaveBalanceRepository.findByEmployeeIdAndLeaveTypeAndYear(leave.getEmployee().getId(), leave.getLeaveType(), year)
                .orElseThrow(() -> new BadRequestException("Leave balance not found"));

        balance.setUsed(balance.getUsed() + (int) days);
        leaveBalanceRepository.save(balance);

        leave.setStatus(LeaveStatus.APPROVED);
        leave.setApprovedBy(approver);

        Leave saved = leaveRepository.save(leave);
        return leaveMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public LeaveResponse rejectLeave(Long leaveId, Long approverEmployeeId) {
        log.info("Rejecting leave ID: {} by approver: {}", leaveId, approverEmployeeId);

        Leave leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Leave request has already been processed");
        }

        Employee approver = employeeRepository.findById(approverEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Approver not found"));

        leave.setStatus(LeaveStatus.REJECTED);
        leave.setApprovedBy(approver);

        Leave saved = leaveRepository.save(leave);
        return leaveMapper.toResponse(saved);
    }

    @Override
    public List<LeaveResponse> getEmployeeLeaveHistory(Long employeeId) {
        log.info("Fetching leave history for employee ID: {}", employeeId);
        return leaveRepository.findByEmployeeId(employeeId).stream()
                .map(leaveMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<LeaveResponse> getAllPendingLeaves() {
        log.info("Fetching all pending leave requests");
        return leaveRepository.findByStatus(LeaveStatus.PENDING).stream()
                .map(leaveMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<LeaveBalanceResponse> getEmployeeLeaveBalances(Long employeeId, int year) {
        log.info("Fetching leave balances for employee ID: {}, year: {}", employeeId, year);
        return leaveBalanceRepository.findByEmployeeIdAndYear(employeeId, year).stream()
                .map(leaveBalanceMapper::toResponse)
                .collect(Collectors.toList());
    }
}
