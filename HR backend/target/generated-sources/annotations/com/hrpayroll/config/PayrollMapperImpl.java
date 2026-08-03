package com.hrpayroll.config;

import com.hrpayroll.dto.PayrollRequest;
import com.hrpayroll.dto.PayrollResponse;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.entity.Payroll;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-08-03T16:12:26+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.100.v20260624-0231, environment: Java 21.0.11 (Eclipse Adoptium)"
)
@Component
public class PayrollMapperImpl implements PayrollMapper {

    @Override
    public Payroll toEntity(PayrollRequest request) {
        if ( request == null ) {
            return null;
        }

        Payroll.PayrollBuilder payroll = Payroll.builder();

        payroll.bonus( request.getBonus() );
        payroll.deductions( request.getDeductions() );
        payroll.payPeriodEnd( request.getPayPeriodEnd() );
        payroll.payPeriodStart( request.getPayPeriodStart() );

        return payroll.build();
    }

    @Override
    public PayrollResponse toResponse(Payroll payroll) {
        if ( payroll == null ) {
            return null;
        }

        PayrollResponse.PayrollResponseBuilder payrollResponse = PayrollResponse.builder();

        payrollResponse.employeeId( payrollEmployeeId( payroll ) );
        payrollResponse.baseSalary( payroll.getBaseSalary() );
        payrollResponse.bonus( payroll.getBonus() );
        payrollResponse.deductions( payroll.getDeductions() );
        payrollResponse.id( payroll.getId() );
        payrollResponse.netSalary( payroll.getNetSalary() );
        payrollResponse.paidDate( payroll.getPaidDate() );
        payrollResponse.payPeriodEnd( payroll.getPayPeriodEnd() );
        payrollResponse.payPeriodStart( payroll.getPayPeriodStart() );
        payrollResponse.payslipPath( payroll.getPayslipPath() );
        payrollResponse.status( payroll.getStatus() );
        payrollResponse.tax( payroll.getTax() );

        payrollResponse.employeeName( payroll.getEmployee() != null ? payroll.getEmployee().getFirstName() + " " + payroll.getEmployee().getLastName() : null );

        return payrollResponse.build();
    }

    private Long payrollEmployeeId(Payroll payroll) {
        if ( payroll == null ) {
            return null;
        }
        Employee employee = payroll.getEmployee();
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
