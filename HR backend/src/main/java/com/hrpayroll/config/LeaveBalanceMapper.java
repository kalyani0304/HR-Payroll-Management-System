package com.hrpayroll.config;

import com.hrpayroll.dto.LeaveBalanceResponse;
import com.hrpayroll.entity.LeaveBalance;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface LeaveBalanceMapper {

    @Mapping(source = "employee.id", target = "employeeId")
    LeaveBalanceResponse toResponse(LeaveBalance leaveBalance);
}
