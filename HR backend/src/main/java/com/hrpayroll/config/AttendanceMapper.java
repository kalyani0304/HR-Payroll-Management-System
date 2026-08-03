package com.hrpayroll.config;

import com.hrpayroll.dto.AttendanceRequest;
import com.hrpayroll.dto.AttendanceResponse;
import com.hrpayroll.entity.Attendance;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AttendanceMapper {

    @Mapping(target = "employee", ignore = true)
    @Mapping(target = "id", ignore = true)
    Attendance toEntity(AttendanceRequest request);

    @Mapping(source = "employee.id", target = "employeeId")
    @Mapping(target = "employeeName", expression = "java(attendance.getEmployee() != null ? attendance.getEmployee().getFirstName() + \" \" + attendance.getEmployee().getLastName() : null)")
    AttendanceResponse toResponse(Attendance attendance);
}
