package com.hrpayroll.serviceimpl;

import com.hrpayroll.dto.*;
import com.hrpayroll.entity.*;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.exception.ResourceNotFoundException;
import com.hrpayroll.repository.DepartmentRepository;
import com.hrpayroll.repository.EmployeeRepository;
import com.hrpayroll.repository.LeaveBalanceRepository;
import com.hrpayroll.repository.UserRepository;
import com.hrpayroll.security.JwtService;
import com.hrpayroll.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    // Temporary store for password reset tokens: email -> token
    private static final Map<String, String> resetTokens = new ConcurrentHashMap<>();

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Registering user: {}", request.getUsername());

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username/Email already exists");
        }

        // 1. Create User
        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);

        // 2. Resolve Department
        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + request.getDepartmentId()));
        }

        // 3. Create Employee
        Employee employee = Employee.builder()
                .user(savedUser)
                .department(department)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getUsername())
                .phone(request.getPhone())
                .dateOfBirth(request.getDateOfBirth())
                .gender(request.getGender())
                .hireDate(request.getHireDate())
                .jobTitle(request.getJobTitle())
                .salary(request.getSalary())
                .status(EmployeeStatus.ACTIVE)
                .build();

        Employee savedEmployee = employeeRepository.save(employee);

        // 4. Initialize Leave Balances for the current year
        int currentYear = LocalDateTime.now().getYear();
        initializeLeaveBalances(savedEmployee, currentYear);

        // 5. Generate Tokens
        String jwtToken = jwtService.generateToken(savedUser);
        String refreshToken = generateAndSaveRefreshToken(savedUser);

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken)
                .username(savedUser.getUsername())
                .role(savedUser.getRole().name())
                .employeeId(savedEmployee.getId())
                .build();
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        log.info("Authenticating user: {}", request.getUsername());

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isActive()) {
            throw new BadRequestException("User account is deactivated");
        }

        String jwtToken = jwtService.generateToken(user);
        String refreshToken = generateAndSaveRefreshToken(user);

        Long employeeId = user.getEmployee() != null ? user.getEmployee().getId() : null;

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken)
                .username(user.getUsername())
                .role(user.getRole().name())
                .employeeId(employeeId)
                .build();
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        log.info("Refreshing token");
        String token = request.getRefreshToken();

        User user = userRepository.findByRefreshToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        if (user.getRefreshTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Refresh token expired. Please login again.");
        }

        String newJwt = jwtService.generateToken(user);
        String newRefresh = generateAndSaveRefreshToken(user);

        Long employeeId = user.getEmployee() != null ? user.getEmployee().getId() : null;

        return AuthResponse.builder()
                .token(newJwt)
                .refreshToken(newRefresh)
                .username(user.getUsername())
                .role(user.getRole().name())
                .employeeId(employeeId)
                .build();
    }

    @Override
    public void forgotPassword(ForgotPasswordRequest request) {
        log.info("Forgot password requested for: {}", request.getEmail());

        User user = userRepository.findByUsername(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        // Generate token and store it
        String token = UUID.randomUUID().toString().substring(0, 6).toUpperCase(); // 6 digit code
        resetTokens.put(request.getEmail(), token);

        log.info("PASSWORD RESET TOKEN FOR {}: {}", request.getEmail(), token);
        System.out.println("=================================================");
        System.out.println("PASSWORD RESET CODE FOR " + request.getEmail() + ": " + token);
        System.out.println("=================================================");
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        log.info("Resetting password for: {}", request.getEmail());

        String storedToken = resetTokens.get(request.getEmail());
        if (storedToken == null || !storedToken.equals(request.getToken())) {
            throw new BadRequestException("Invalid or expired password reset token");
        }

        User user = userRepository.findByUsername(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetTokens.remove(request.getEmail());
        log.info("Password successfully reset for: {}", request.getEmail());
    }

    @Override
    @Transactional
    public void logout(String username) {
        log.info("Logging out user: {}", username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setRefreshToken(null);
        user.setRefreshTokenExpiry(null);
        userRepository.save(user);
    }

    private String generateAndSaveRefreshToken(User user) {
        String refreshToken = UUID.randomUUID().toString();
        user.setRefreshToken(refreshToken);
        // Expire in 7 days
        user.setRefreshTokenExpiry(LocalDateTime.now().plusDays(7));
        userRepository.save(user);
        return refreshToken;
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
