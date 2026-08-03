package com.hrpayroll.dto;

import com.hrpayroll.entity.EmployeeStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeResponse {

    private Long id;
    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private String gender;
    private LocalDate hireDate;
    private String jobTitle;
    private BigDecimal salary;
    private EmployeeStatus status;
    private String profileImage;
    private Long departmentId;
    private String departmentName;
}
