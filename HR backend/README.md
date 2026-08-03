# HR & Payroll Management System Backend

This repository contains the backend service for the HR & Payroll Management System. It is built using Java 21, Spring Boot 3.3.2, Spring Security 6, JWT Authentication, and JPA (Hibernate) with MySQL 8.

## Technology Stack

- **Java Version**: 21
- **Framework**: Spring Boot 3.3.2
- **Security**: Spring Security 6 & JWT (HS256)
- **Database**: MySQL 8 & Spring Data JPA
- **DTO Mappings**: MapStruct 1.5.5
- **PDF Export**: OpenPDF 2.0.2
- **Documentation**: Springdoc OpenAPI / Swagger UI
- **Build Tool**: Maven

---

## Folder Structure

```
com.hrpayroll
│
├── config                 # Configuration classes (CORS, Security, OpenApi, MapStruct)
├── controller             # REST API Controller layer
├── dto                    # Request and Response Data Transfer Objects
├── entity                 # JPA database entities and enums
├── exception              # Custom domain exceptions & Global Exception Handler
├── repository             # JPA database repositories
├── security               # JWT filtering and Authentication services
├── service                # Service interfaces
├── serviceimpl            # Business logic implementations
├── util                   # Custom utility classes
└── HrPayrollApplication   # Main Entry Point
```

---

## Getting Started

### Prerequisites
- Java 21 JDK installed.
- Maven installed.
- MySQL Server 8 running locally on port `3306`.

### Database Configuration
1. Log into your MySQL database server.
2. Create a database called `hr_payroll_db`:
   ```sql
   CREATE DATABASE hr_payroll_db;
   ```
3. The database schema will automatically generate via Hibernate's `spring.jpa.hibernate.ddl-auto=update` settings when the application boots up.
4. (Optional) You can inspect or run the raw SQL schema located at [schema.sql](file:///c:/Users/Admin/Desktop/HR%20backend/src/main/resources/db/schema.sql).

---

## Build and Run

1. Open your terminal in the root directory `c:\Users\Admin\Desktop\HR backend`.
2. Compile and package the application using Maven:
   ```bash
   mvn clean install
   ```
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```
4. The server will start on port `8080` with context path `/api/v1`.

---

## API Documentation (Swagger)

Once the application is running, you can access the Swagger UI interface to interactively test endpoints:
- **Swagger URL**: [http://localhost:8080/api/v1/swagger-ui/index.html](http://localhost:8080/api/v1/swagger-ui/index.html)
- **API Docs Spec**: [http://localhost:8080/api/v1/v3/api-docs](http://localhost:8080/api/v1/v3/api-docs)

---

## How to Test Endpoint APIs

### 1. Using Postman Collection
- Import the provided Postman collection file: [postman_collection.json](file:///c:/Users/Admin/Desktop/HR%20backend/postman_collection.json).
- Make a `POST` request to `/auth/register` to register an initial HR or Admin user:
  ```json
  {
    "username": "hr@hrpayroll.com",
    "password": "AdminPassword@123",
    "role": "ROLE_HR",
    "firstName": "Jane",
    "lastName": "Doe",
    "phone": "+1234567890",
    "dateOfBirth": "1990-05-15",
    "gender": "Female",
    "hireDate": "2026-08-01",
    "jobTitle": "HR Director",
    "salary": 85000.00
  }
  ```
- Send a `POST` to `/auth/login` using the same email/password to retrieve your JWT access token.
- Postman's login test script will automatically set the environment variables `jwtToken`, `refreshToken`, and `employeeId` for subsequent requests.

### 2. Password Reset Flow
- Call `POST /auth/forgot-password` with email `"hr@hrpayroll.com"`.
- The system logs will print the 6-character reset token code (e.g. `PASSWORD RESET CODE FOR hr@hrpayroll.com: D3F4G5`). Check your IDE/console logs.
- Call `POST /auth/reset-password` passing the code and new password.

### 3. File Directory Uploads
- Profile images and payroll payslip PDFs are stored locally in the following folders:
  - `uploads/profile-images/`
  - `uploads/payslips/`
- Ensure that the application process has permissions to read and write to these folders.
