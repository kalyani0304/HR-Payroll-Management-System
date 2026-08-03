package com.hrpayroll.config;

import com.hrpayroll.dto.DepartmentRequest;
import com.hrpayroll.dto.DepartmentResponse;
import com.hrpayroll.entity.Department;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface DepartmentMapper {

    Department toEntity(DepartmentRequest request);

    @Mapping(target = "employeeCount", expression = "java(department.getEmployees() != null ? department.getEmployees().size() : 0)")
    DepartmentResponse toResponse(Department department);
}
