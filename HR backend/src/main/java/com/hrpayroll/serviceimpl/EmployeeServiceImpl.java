package com.hrpayroll.serviceimpl;

import com.hrpayroll.config.EmployeeMapper;
import com.hrpayroll.dto.EmployeeRequest;
import com.hrpayroll.dto.EmployeeResponse;
import com.hrpayroll.entity.*;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.exception.ResourceNotFoundException;
import com.hrpayroll.repository.DepartmentRepository;
import com.hrpayroll.repository.EmployeeRepository;
import com.hrpayroll.repository.LeaveBalanceRepository;
import com.hrpayroll.repository.UserRepository;
import com.hrpayroll.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmployeeMapper employeeMapper;

    @Value("${app.upload.profile-images}")
    private String profileImageDir;

    @Override
    @Transactional
    public EmployeeResponse addEmployee(EmployeeRequest request) {
        log.info("Adding employee with email: {}", request.getEmail());

        if (employeeRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("Employee with this email already exists");
        }

        // 1. Create default User
        User user = User.builder()
                .username(request.getEmail())
                .password(passwordEncoder.encode("Password@123")) // Default password
                .role(Role.ROLE_EMPLOYEE)
                .isActive(true)
                .build();
        User savedUser = userRepository.save(user);

        // 2. Resolve Department
        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        }

        // 3. Create Employee
        Employee employee = employeeMapper.toEntity(request);
        employee.setUser(savedUser);
        employee.setDepartment(department);
        employee.setStatus(EmployeeStatus.ACTIVE);

        Employee savedEmployee = employeeRepository.save(employee);

        // 4. Initialize leave balance
        int currentYear = LocalDateTime.now().getYear();
        initializeLeaveBalances(savedEmployee, currentYear);

        return employeeMapper.toResponse(savedEmployee);
    }

    @Override
    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        log.info("Updating employee with ID: {}", id);

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + id));

        // Update fields
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setPhone(request.getPhone());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setGender(request.getGender());
        employee.setHireDate(request.getHireDate());
        employee.setJobTitle(request.getJobTitle());
        employee.setSalary(request.getSalary());

        if (request.getStatus() != null) {
            employee.setStatus(request.getStatus());
            // Synchronize User status
            User user = employee.getUser();
            if (user != null) {
                user.setActive(request.getStatus() == EmployeeStatus.ACTIVE);
                userRepository.save(user);
            }
        }

        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            employee.setDepartment(department);
        } else {
            employee.setDepartment(null);
        }

        Employee updatedEmployee = employeeRepository.save(employee);
        return employeeMapper.toResponse(updatedEmployee);
    }

    @Override
    @Transactional
    public void deleteEmployee(Long id) {
        log.info("Deleting employee with ID: {}", id);
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + id));

        // Delete associated User as well (User is deleted, employee cascading handles DB constraint, but user is parent in code)
        User user = employee.getUser();
        if (user != null) {
            userRepository.delete(user);
        } else {
            employeeRepository.delete(employee);
        }
    }

    @Override
    public EmployeeResponse getEmployeeById(Long id) {
        log.info("Fetching employee with ID: {}", id);
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + id));
        return employeeMapper.toResponse(employee);
    }

    @Override
    public Page<EmployeeResponse> getAllEmployees(int page, int size, String sortBy, String sortDir) {
        log.info("Fetching all employees page: {}, size: {}", page, size);
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Employee> employeePage = employeeRepository.findAll(pageable);

        return employeePage.map(employeeMapper::toResponse);
    }

    @Override
    public Page<EmployeeResponse> searchEmployees(String keyword, int page, int size, String sortBy, String sortDir) {
        log.info("Searching employees with keyword: {}, page: {}, size: {}", keyword, page, size);
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Employee> employeePage = employeeRepository.searchEmployees(keyword, pageable);

        return employeePage.map(employeeMapper::toResponse);
    }

    @Override
    @Transactional
    public EmployeeResponse uploadProfileImage(Long id, MultipartFile file) {
        log.info("Uploading profile image for employee ID: {}", id);
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + id));

        if (file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }

        try {
            // Create uploads directory if not exists
            Path uploadPath = Paths.get(profileImageDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate a unique file name
            String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            // Update employee profile image URL
            employee.setProfileImage(fileName);
            Employee updatedEmployee = employeeRepository.save(employee);

            return employeeMapper.toResponse(updatedEmployee);
        } catch (IOException e) {
            log.error("Failed to save profile image: ", e);
            throw new BadRequestException("Failed to upload profile image: " + e.getMessage());
        }
    }

    private void initializeLeaveBalances(Employee employee, int year) {
        // Standard allocations: CASUAL (10), SICK (10), MATERNITY (90), PATERNITY (15), UNPAID (30)
        LeaveBalance casual = LeaveBalance.builder()
                .employee(employee)
                .leaveType(LeaveType.CASUAL)
                .allocated(10)
                .used(0)
                .year(year)
                .build();

        LeaveBalance sick = LeaveBalance.builder()
                .employee(employee)
                .leaveType(LeaveType.SICK)
                .allocated(10)
                .used(0)
                .year(year)
                .build();

        LeaveBalance maternity = LeaveBalance.builder()
                .employee(employee)
                .leaveType(LeaveType.MATERNITY)
                .allocated(90)
                .used(0)
                .year(year)
                .build();

        LeaveBalance paternity = LeaveBalance.builder()
                .employee(employee)
                .leaveType(LeaveType.PATERNITY)
                .allocated(15)
                .used(0)
                .year(year)
                .build();

        LeaveBalance unpaid = LeaveBalance.builder()
                .employee(employee)
                .leaveType(LeaveType.UNPAID)
                .allocated(30)
                .used(0)
                .year(year)
                .build();

        leaveBalanceRepository.save(casual);
        leaveBalanceRepository.save(sick);
        leaveBalanceRepository.save(maternity);
        leaveBalanceRepository.save(paternity);
        leaveBalanceRepository.save(unpaid);
    }
}
