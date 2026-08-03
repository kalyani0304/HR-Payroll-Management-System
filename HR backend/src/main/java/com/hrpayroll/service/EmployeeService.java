package com.hrpayroll.service;

import com.hrpayroll.dto.EmployeeRequest;
import com.hrpayroll.dto.EmployeeResponse;
import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

public interface EmployeeService {

    EmployeeResponse addEmployee(EmployeeRequest request);

    EmployeeResponse updateEmployee(Long id, EmployeeRequest request);

    void deleteEmployee(Long id);

    EmployeeResponse getEmployeeById(Long id);

    Page<EmployeeResponse> getAllEmployees(int page, int size, String sortBy, String sortDir);

    Page<EmployeeResponse> searchEmployees(String keyword, int page, int size, String sortBy, String sortDir);

    EmployeeResponse uploadProfileImage(Long id, MultipartFile file);
}
