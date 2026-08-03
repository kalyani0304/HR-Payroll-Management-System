package com.hrpayroll.config;

import com.hrpayroll.dto.AttendanceRequest;
import com.hrpayroll.dto.AttendanceResponse;
import com.hrpayroll.entity.Attendance;
import com.hrpayroll.entity.Employee;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-08-03T16:12:26+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.100.v20260624-0231, environment: Java 21.0.11 (Eclipse Adoptium)"
)
@Component
public class AttendanceMapperImpl implements AttendanceMapper {

    @Override
    public Attendance toEntity(AttendanceRequest request) {
        if ( request == null ) {
            return null;
        }

        Attendance.AttendanceBuilder attendance = Attendance.builder();

        attendance.checkIn( request.getCheckIn() );
        attendance.checkOut( request.getCheckOut() );
        attendance.date( request.getDate() );
        attendance.status( request.getStatus() );

        return attendance.build();
    }

    @Override
    public AttendanceResponse toResponse(Attendance attendance) {
        if ( attendance == null ) {
            return null;
        }

        AttendanceResponse.AttendanceResponseBuilder attendanceResponse = AttendanceResponse.builder();

        attendanceResponse.employeeId( attendanceEmployeeId( attendance ) );
        attendanceResponse.checkIn( attendance.getCheckIn() );
        attendanceResponse.checkOut( attendance.getCheckOut() );
        attendanceResponse.date( attendance.getDate() );
        attendanceResponse.id( attendance.getId() );
        attendanceResponse.status( attendance.getStatus() );

        attendanceResponse.employeeName( attendance.getEmployee() != null ? attendance.getEmployee().getFirstName() + " " + attendance.getEmployee().getLastName() : null );

        return attendanceResponse.build();
    }

    private Long attendanceEmployeeId(Attendance attendance) {
        if ( attendance == null ) {
            return null;
        }
        Employee employee = attendance.getEmployee();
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
