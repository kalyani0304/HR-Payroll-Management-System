package com.hrpayroll.config;

import com.hrpayroll.dto.LeaveBalanceResponse;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.entity.LeaveBalance;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-08-03T16:12:25+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.100.v20260624-0231, environment: Java 21.0.11 (Eclipse Adoptium)"
)
@Component
public class LeaveBalanceMapperImpl implements LeaveBalanceMapper {

    @Override
    public LeaveBalanceResponse toResponse(LeaveBalance leaveBalance) {
        if ( leaveBalance == null ) {
            return null;
        }

        LeaveBalanceResponse.LeaveBalanceResponseBuilder leaveBalanceResponse = LeaveBalanceResponse.builder();

        leaveBalanceResponse.employeeId( leaveBalanceEmployeeId( leaveBalance ) );
        leaveBalanceResponse.allocated( leaveBalance.getAllocated() );
        leaveBalanceResponse.id( leaveBalance.getId() );
        leaveBalanceResponse.leaveType( leaveBalance.getLeaveType() );
        leaveBalanceResponse.used( leaveBalance.getUsed() );
        leaveBalanceResponse.year( leaveBalance.getYear() );

        return leaveBalanceResponse.build();
    }

    private Long leaveBalanceEmployeeId(LeaveBalance leaveBalance) {
        if ( leaveBalance == null ) {
            return null;
        }
        Employee employee = leaveBalance.getEmployee();
        if ( employee == null ) {
            return null;
        }
        Long id = employee.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }
}
