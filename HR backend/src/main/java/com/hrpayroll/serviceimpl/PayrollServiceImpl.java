package com.hrpayroll.serviceimpl;

import com.hrpayroll.config.PayrollMapper;
import com.hrpayroll.dto.PayrollRequest;
import com.hrpayroll.dto.PayrollResponse;
import com.hrpayroll.entity.Employee;
import com.hrpayroll.entity.Payroll;
import com.hrpayroll.entity.PayrollStatus;
import com.hrpayroll.exception.BadRequestException;
import com.hrpayroll.exception.ResourceNotFoundException;
import com.hrpayroll.repository.EmployeeRepository;
import com.hrpayroll.repository.PayrollRepository;
import com.hrpayroll.service.PayrollService;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PayrollServiceImpl implements PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;
    private final PayrollMapper payrollMapper;

    @Value("${app.upload.payslips}")
    private String payslipDir;

    @Override
    @Transactional
    public PayrollResponse calculatePayroll(PayrollRequest request) {
        log.info("Calculating payroll for employee ID: {} for period {} to {}",
                request.getEmployeeId(), request.getPayPeriodStart(), request.getPayPeriodEnd());

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        Optional<Payroll> existing = payrollRepository.findByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(
                request.getEmployeeId(), request.getPayPeriodStart(), request.getPayPeriodEnd());
        if (existing.isPresent()) {
            throw new BadRequestException("Payroll already processed for this employee and period");
        }

        BigDecimal baseSalary = employee.getSalary();
        BigDecimal bonus = request.getBonus() != null ? request.getBonus() : BigDecimal.ZERO;
        BigDecimal deductions = request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO;

        // Simple Tax calculation: 12% of (Base Salary + Bonus)
        BigDecimal grossSalary = baseSalary.add(bonus);
        BigDecimal tax = grossSalary.multiply(BigDecimal.valueOf(0.12));

        BigDecimal netSalary = grossSalary.subtract(deductions).subtract(tax);

        Payroll payroll = Payroll.builder()
                .employee(employee)
                .payPeriodStart(request.getPayPeriodStart())
                .payPeriodEnd(request.getPayPeriodEnd())
                .baseSalary(baseSalary)
                .bonus(bonus)
                .deductions(deductions)
                .tax(tax)
                .netSalary(netSalary)
                .status(PayrollStatus.PENDING)
                .build();

        Payroll saved = payrollRepository.save(payroll);
        return payrollMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public PayrollResponse markAsPaid(Long payrollId) {
        log.info("Marking payroll ID: {} as PAID", payrollId);
        Payroll payroll = payrollRepository.findById(payrollId)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found"));

        if (payroll.getStatus() == PayrollStatus.PAID) {
            throw new BadRequestException("Payroll has already been marked as PAID");
        }

        payroll.setStatus(PayrollStatus.PAID);
        payroll.setPaidDate(LocalDate.now());

        Payroll saved = payrollRepository.save(payroll);
        return payrollMapper.toResponse(saved);
    }

    @Override
    public List<PayrollResponse> getEmployeePayrolls(Long employeeId) {
        log.info("Fetching payrolls for employee ID: {}", employeeId);
        return payrollRepository.findByEmployeeId(employeeId).stream()
                .map(payrollMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<PayrollResponse> getPayrollsByPeriod(LocalDate start, LocalDate end) {
        log.info("Fetching payrolls for period {} to {}", start, end);
        return payrollRepository.findByPayPeriodStartAndPayPeriodEnd(start, end).stream()
                .map(payrollMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public byte[] generatePayslipPdf(Long payrollId) {
        log.info("Generating PDF payslip for payroll ID: {}", payrollId);
        Payroll payroll = payrollRepository.findById(payrollId)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found"));

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, baos);

            document.open();

            // Font Styles
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.DARK_GRAY);
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.BLACK);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);

            // Add Header Title
            Paragraph title = new Paragraph("HR & PAYROLL SYSTEM - PAYSLIP", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            // Period and Date Info Table
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            infoTable.setSpacingAfter(15);

            Employee emp = payroll.getEmployee();
            String empName = emp.getFirstName() + " " + emp.getLastName();

            addTableCell(infoTable, "Employee Name:", empName, boldFont, normalFont);
            addTableCell(infoTable, "Employee Email:", emp.getEmail(), boldFont, normalFont);
            addTableCell(infoTable, "Job Title:", emp.getJobTitle() != null ? emp.getJobTitle() : "N/A", boldFont, normalFont);
            addTableCell(infoTable, "Department:", emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A", boldFont, normalFont);
            addTableCell(infoTable, "Pay Period Start:", payroll.getPayPeriodStart().format(DateTimeFormatter.ISO_DATE), boldFont, normalFont);
            addTableCell(infoTable, "Pay Period End:", payroll.getPayPeriodEnd().format(DateTimeFormatter.ISO_DATE), boldFont, normalFont);
            addTableCell(infoTable, "Status:", payroll.getStatus().name(), boldFont, normalFont);
            addTableCell(infoTable, "Payment Date:", payroll.getPaidDate() != null ? payroll.getPaidDate().format(DateTimeFormatter.ISO_DATE) : "PENDING", boldFont, normalFont);

            document.add(infoTable);

            // Add Details Section
            Paragraph sectionTitle = new Paragraph("Salary Breakdown", sectionFont);
            sectionTitle.setSpacingAfter(10);
            document.add(sectionTitle);

            PdfPTable salaryTable = new PdfPTable(2);
            salaryTable.setWidthPercentage(100);
            salaryTable.setSpacingAfter(20);

            addTableCell(salaryTable, "Description", "Amount (USD)", boldFont, boldFont);
            addTableCell(salaryTable, "Base Salary", "$" + payroll.getBaseSalary(), normalFont, normalFont);
            addTableCell(salaryTable, "Bonus (+)", "$" + payroll.getBonus(), normalFont, normalFont);
            addTableCell(salaryTable, "Deductions (-)", "$" + payroll.getDeductions(), normalFont, normalFont);
            addTableCell(salaryTable, "Income Tax (-)", "$" + payroll.getTax(), normalFont, normalFont);
            addTableCell(salaryTable, "Net Salary", "$" + payroll.getNetSalary(), boldFont, boldFont);

            document.add(salaryTable);

            // Add Footer Note
            Paragraph footer = new Paragraph("This is a computer generated document and does not require a signature.",
                    FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8, Color.GRAY));
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();

            byte[] pdfBytes = baos.toByteArray();

            // Save PDF to Local Storage directory
            Path uploadPath = Paths.get(payslipDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String filename = "payslip_" + payrollId + "_" + System.currentTimeMillis() + ".pdf";
            Path filepath = uploadPath.resolve(filename);
            Files.write(filepath, pdfBytes);

            // Update database path
            payroll.setPayslipPath(filename);
            payrollRepository.save(payroll);

            return pdfBytes;
        } catch (DocumentException | IOException e) {
            log.error("Failed to generate PDF payslip: ", e);
            throw new BadRequestException("Failed to generate PDF payslip: " + e.getMessage());
        }
    }

    private void addTableCell(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell cell1 = new PdfPCell(new Phrase(label, labelFont));
        cell1.setBorderColor(Color.LIGHT_GRAY);
        cell1.setPadding(6);
        table.addCell(cell1);

        PdfPCell cell2 = new PdfPCell(new Phrase(value, valueFont));
        cell2.setBorderColor(Color.LIGHT_GRAY);
        cell2.setPadding(6);
        table.addCell(cell2);
    }
}
