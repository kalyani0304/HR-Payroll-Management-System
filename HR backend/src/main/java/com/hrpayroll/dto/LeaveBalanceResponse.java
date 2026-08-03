package com.hrpayroll.dto;

import com.hrpayroll.entity.LeaveType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaveBalanceResponse {

    private Long id;
    private Long employeeId;
    private LeaveType leaveType;
    private int allocated;
    private int used;
    private int year;
}
