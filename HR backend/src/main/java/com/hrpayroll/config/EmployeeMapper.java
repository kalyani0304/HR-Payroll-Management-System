package com.hrpayroll.config;

import com.hrpayroll.dto.EmployeeRequest;
import com.hrpayroll.dto.EmployeeResponse;
import com.hrpayroll.entity.Employee;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface EmployeeMapper {

    @Mapping(target = "user", ignore = true)
    @Mapping(target = "department", ignore = true)
    @Mapping(target = "attendances", ignore = true)
    @Mapping(target = "leaves", ignore = true)
    @Mapping(target = "leaveBalances", ignore = true)
    @Mapping(target = "payrolls", ignore = true)
    @Mapping(target = "profileImage", ignore = true)
    @Mapping(target = "id", ignore = true)
    Employee toEntity(EmployeeRequest request);

    @Mapping(source = "department.id", target = "departmentId")
    @Mapping(source = "department.name", target = "departmentName")
    @Mapping(source = "user.id", target = "userId")
    EmployeeResponse toResponse(Employee employee);
}
