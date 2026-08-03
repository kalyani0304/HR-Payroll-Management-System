package com.hrpayroll.service;

import com.hrpayroll.dto.DepartmentRequest;
import com.hrpayroll.dto.DepartmentResponse;

import java.util.List;

public interface DepartmentService {

    DepartmentResponse createDepartment(DepartmentRequest request);

    DepartmentResponse updateDepartment(Long id, DepartmentRequest request);

    void deleteDepartment(Long id);

    DepartmentResponse getDepartmentById(Long id);

    List<DepartmentResponse> getAllDepartments();

    void assignEmployeesToDepartment(Long departmentId, List<Long> employeeIds);
}
