package com.hrpayroll.config;

import com.hrpayroll.dto.LeaveRequest;
import com.hrpayroll.dto.LeaveResponse;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.entity.Leave;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-08-03T16:12:26+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.100.v20260624-0231, environment: Java 21.0.11 (Eclipse Adoptium)"
)
@Component
public class LeaveMapperImpl implements LeaveMapper {

    @Override
    public Leave toEntity(LeaveRequest request) {
        if ( request == null ) {
            return null;
        }

        Leave.LeaveBuilder leave = Leave.builder();

        leave.endDate( request.getEndDate() );
        leave.leaveType( request.getLeaveType() );
        leave.reason( request.getReason() );
        leave.startDate( request.getStartDate() );

        return leave.build();
    }

    @Override
    public LeaveResponse toResponse(Leave leave) {
        if ( leave == null ) {
            return null;
        }

        LeaveResponse.LeaveResponseBuilder leaveResponse = LeaveResponse.builder();

        leaveResponse.employeeId( leaveEmployeeId( leave ) );
        leaveResponse.approvedById( leaveApprovedById( leave ) );
        leaveResponse.createdAt( leave.getCreatedAt() );
        leaveResponse.endDate( leave.getEndDate() );
        leaveResponse.id( leave.getId() );
        leaveResponse.leaveType( leave.getLeaveType() );
        leaveResponse.reason( leave.getReason() );
        leaveResponse.startDate( leave.getStartDate() );
        leaveResponse.status( leave.getStatus() );

        leaveResponse.employeeName( leave.getEmployee() != null ? leave.getEmployee().getFirstName() + " " + leave.getEmployee().getLastName() : null );
        leaveResponse.approvedByName( leave.getApprovedBy() != null ? leave.getApprovedBy().getFirstName() + " " + leave.getApprovedBy().getLastName() : null );

        return leaveResponse.build();
    }

    private Long leaveEmployeeId(Leave leave) {
        if ( leave == null ) {
            return null;
        }
        Employee employee = leave.getEmployee();
        if ( employee == null ) {
            return null;
        }
        Long id = employee.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private Long leaveApprovedById(Leave leave) {
        if ( leave == null ) {
            return null;
        }
        Employee approvedBy = leave.getApprovedBy();
        if ( approvedBy == null ) {
            return null;
        }
        Long id = approvedBy.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }
}
