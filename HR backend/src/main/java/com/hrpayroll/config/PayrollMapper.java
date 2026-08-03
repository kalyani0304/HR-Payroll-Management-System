package com.hrpayroll.config;

import com.hrpayroll.dto.PayrollRequest;
import com.hrpayroll.dto.PayrollResponse;
import com.hrpayroll.entity.Payroll;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface PayrollMapper {

    @Mapping(target = "employee", ignore = true)
    @Mapping(target = "baseSalary", ignore = true)
    @Mapping(target = "netSalary", ignore = true)
    @Mapping(target = "tax", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "paidDate", ignore = true)
    @Mapping(target = "payslipPath", ignore = true)
    @Mapping(target = "id", ignore = true)
    Payroll toEntity(PayrollRequest request);

    @Mapping(source = "employee.id", target = "employeeId")
    @Mapping(target = "employeeName", expression = "java(payroll.getEmployee() != null ? payroll.getEmployee().getFirstName() + \" \" + payroll.getEmployee().getLastName() : null)")
    PayrollResponse toResponse(Payroll payroll);
}
