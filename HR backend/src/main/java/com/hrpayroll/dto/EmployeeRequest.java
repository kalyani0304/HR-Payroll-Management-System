package com.hrpayroll.dto;

import com.hrpayroll.entity.EmployeeStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class EmployeeRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Must be a valid email address")
    private String email;

    private String phone;

    private LocalDate dateOfBirth;

    private String gender;

    @NotNull(message = "Hire date is required")
    private LocalDate hireDate;

    private String jobTitle;

    @NotNull(message = "Salary is required")
    private BigDecimal salary;

    private EmployeeStatus status;

    private Long departmentId;
}
