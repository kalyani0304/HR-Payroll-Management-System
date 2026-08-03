package com.hrpayroll.service;

import com.hrpayroll.dto.LeaveBalanceResponse;
import com.hrpayroll.dto.LeaveRequest;
import com.hrpayroll.dto.LeaveResponse;

import java.util.List;

public interface LeaveService {

    LeaveResponse applyLeave(Long employeeId, LeaveRequest request);

    LeaveResponse approveLeave(Long leaveId, Long approverEmployeeId);

    LeaveResponse rejectLeave(Long leaveId, Long approverEmployeeId);

    List<LeaveResponse> getEmployeeLeaveHistory(Long employeeId);

    List<LeaveResponse> getAllPendingLeaves();

    List<LeaveBalanceResponse> getEmployeeLeaveBalances(Long employeeId, int year);
}
