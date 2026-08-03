package com.hrpayroll.config;

import com.hrpayroll.dto.EmployeeRequest;
import com.hrpayroll.dto.EmployeeResponse;
import com.hrpayroll.entity.Department;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.entity.User;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-08-03T16:12:27+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.100.v20260624-0231, environment: Java 21.0.11 (Eclipse Adoptium)"
)
@Component
public class EmployeeMapperImpl implements EmployeeMapper {

    @Override
    public Employee toEntity(EmployeeRequest request) {
        if ( request == null ) {
            return null;
        }

        Employee.EmployeeBuilder employee = Employee.builder();

        employee.dateOfBirth( request.getDateOfBirth() );
        employee.email( request.getEmail() );
        employee.firstName( request.getFirstName() );
        employee.gender( request.getGender() );
        employee.hireDate( request.getHireDate() );
        employee.jobTitle( request.getJobTitle() );
        employee.lastName( request.getLastName() );
        employee.phone( request.getPhone() );
        employee.salary( request.getSalary() );
        employee.status( request.getStatus() );

        return employee.build();
    }

    @Override
    public EmployeeResponse toResponse(Employee employee) {
        if ( employee == null ) {
            return null;
        }

        EmployeeResponse.EmployeeResponseBuilder employeeResponse = EmployeeResponse.builder();

        employeeResponse.departmentId( employeeDepartmentId( employee ) );
        employeeResponse.departmentName( employeeDepartmentName( employee ) );
        employeeResponse.userId( employeeUserId( employee ) );
        employeeResponse.dateOfBirth( employee.getDateOfBirth() );
        employeeResponse.email( employee.getEmail() );
        employeeResponse.firstName( employee.getFirstName() );
        employeeResponse.gender( employee.getGender() );
        employeeResponse.hireDate( employee.getHireDate() );
        employeeResponse.id( employee.getId() );
        employeeResponse.jobTitle( employee.getJobTitle() );
        employeeResponse.lastName( employee.getLastName() );
        employeeResponse.phone( employee.getPhone() );
        employeeResponse.profileImage( employee.getProfileImage() );
        employeeResponse.salary( employee.getSalary() );
        employeeResponse.status( employee.getStatus() );

        return employeeResponse.build();
    }

    private Long employeeDepartmentId(Employee employee) {
        if ( employee == null ) {
            return null;
        }
        Department department = employee.getDepartment();
        if ( department == null ) {
            return null;
        }
        Long id = department.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private String employeeDepartmentName(Employee employee) {
        if ( employee == null ) {
            return null;
        }
        Department department = employee.getDepartment();
        if ( department == null ) {
            return null;
        }
        String name = department.getName();
        if ( name == null ) {
            return null;
        }
        return name;
    }

    private Long employeeUserId(Employee employee) {
        if ( employee == null ) {
            return null;
        }
        User user = employee.getUser();
        if ( user == null ) {
            return null;
        }
        Long id = user.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }
}
