package com.hrpayroll.config;

import com.hrpayroll.dto.DepartmentRequest;
import com.hrpayroll.dto.DepartmentResponse;
import com.hrpayroll.entity.Department;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-08-03T16:12:26+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.100.v20260624-0231, environment: Java 21.0.11 (Eclipse Adoptium)"
)
@Component
public class DepartmentMapperImpl implements DepartmentMapper {

    @Override
    public Department toEntity(DepartmentRequest request) {
        if ( request == null ) {
            return null;
        }

        Department.DepartmentBuilder department = Department.builder();

        department.code( request.getCode() );
        department.description( request.getDescription() );
        department.name( request.getName() );

        return department.build();
    }

    @Override
    public DepartmentResponse toResponse(Department department) {
        if ( department == null ) {
            return null;
        }

        DepartmentResponse.DepartmentResponseBuilder departmentResponse = DepartmentResponse.builder();

        departmentResponse.code( department.getCode() );
        departmentResponse.description( department.getDescription() );
        departmentResponse.id( department.getId() );
        departmentResponse.name( department.getName() );

        departmentResponse.employeeCount( department.getEmployees() != null ? department.getEmployees().size() : 0 );

        return departmentResponse.build();
    }
}
