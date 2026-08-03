import React, { useState } from 'react';
import { FaFilePdf, FaFileCsv, FaUsers, FaRegClock, FaMoneyBillWave } from 'react-icons/fa';
import useToast from '../../hooks/useToast';
import { db } from '../../utils/mockData';
import { formatCurrency } from '../../utils/formatters';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';

export const Reports = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('employees'); // employees, attendance, payroll
  const [exporting, setExporting] = useState(false);

  const triggerExport = (format, reportType) => {
    setExporting(true);
    showToast(`Initializing export of ${reportType} report...`, "info");
    
    setTimeout(() => {
      setExporting(false);
      showToast(`${reportType} report exported successfully as ${format.toUpperCase()}!`, "success");
      
      // Simulate file download by opening print dialog for PDF
      if (format === 'pdf') {
        window.print();
      }
    }, 1500);
  };

  // Mock data previews
  const mockEmployees = db.getEmployees().slice(0, 5);
  const mockAttendance = db.getAttendance().slice(0, 5);
  const mockPayroll = db.getPayroll().slice(0, 5);

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Reports' }]} />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Reports Center</h2>
          <p className="text-muted m-0">Generate, review, and export organization records summaries.</p>
        </div>
      </div>

      {exporting && <Loader overlay text="Compiling database files and generating download payload..." />}

      {/* Tab controls */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4">
          <div 
            className={`card-custom p-4 text-center cursor-pointer h-100 ${activeTab === 'employees' ? 'border-primary' : ''}`}
            onClick={() => setActiveTab('employees')}
            style={{ cursor: 'pointer', border: activeTab === 'employees' ? '2px solid var(--primary-color)' : undefined }}
          >
            <FaUsers className="text-primary fs-3 mb-2" />
            <h5 className="font-display fw-bold mb-1">Employee Directories</h5>
            <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Export lists of active employees, roles, and contacts.</p>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div 
            className={`card-custom p-4 text-center cursor-pointer h-100 ${activeTab === 'attendance' ? 'border-primary' : ''}`}
            onClick={() => setActiveTab('attendance')}
            style={{ cursor: 'pointer', border: activeTab === 'attendance' ? '2px solid var(--primary-color)' : undefined }}
          >
            <FaRegClock className="text-success fs-3 mb-2" />
            <h5 className="font-display fw-bold mb-1">Attendance Audits</h5>
            <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Export shifts check-in logs and overtime sheets.</p>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div 
            className={`card-custom p-4 text-center cursor-pointer h-100 ${activeTab === 'payroll' ? 'border-primary' : ''}`}
            onClick={() => setActiveTab('payroll')}
            style={{ cursor: 'pointer', border: activeTab === 'payroll' ? '2px solid var(--primary-color)' : undefined }}
          >
            <FaMoneyBillWave className="text-warning fs-3 mb-2" />
            <h5 className="font-display fw-bold mb-1">Payroll Outlays</h5>
            <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Export salary sheets, bonuses, and tax deductions.</p>
          </div>
        </div>
      </div>

      {/* Preview & Action Panel */}
      <div className="card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 border-bottom pb-3">
          <h4 className="font-display h5 fw-bold m-0 text-capitalize">
            {activeTab} Report Preview (Last 5 Records)
          </h4>
          <div className="d-flex gap-2 mt-2 mt-sm-0">
            <button 
              className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 py-2 px-3"
              onClick={() => triggerExport('pdf', activeTab)}
            >
              <FaFilePdf /> Export PDF
            </button>
            <button 
              className="btn btn-outline-success btn-sm d-flex align-items-center gap-1 py-2 px-3"
              onClick={() => triggerExport('csv', activeTab)}
            >
              <FaFileCsv /> Export CSV
            </button>
          </div>
        </div>

        {/* Dynamic Previews depending on active tab */}
        <div className="table-responsive">
          {activeTab === 'employees' && (
            <table className="table table-bordered table-sm align-middle text-nowrap" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr className="bg-light">
                  <th className="p-2">Emp ID</th>
                  <th className="p-2">Full Name</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Department</th>
                  <th className="p-2">Designation</th>
                  <th className="p-2">Base Salary</th>
                </tr>
              </thead>
              <tbody>
                {mockEmployees.map(emp => (
                  <tr key={emp.id}>
                    <td className="p-2 fw-semibold">#{emp.id}</td>
                    <td className="p-2">{emp.name}</td>
                    <td className="p-2">{emp.email}</td>
                    <td className="p-2">{emp.department}</td>
                    <td className="p-2 text-secondary">{emp.role}</td>
                    <td className="p-2 fw-medium">{formatCurrency(emp.salary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'attendance' && (
            <table className="table table-bordered table-sm align-middle text-nowrap" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr className="bg-light">
                  <th className="p-2">Emp ID</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Check In</th>
                  <th className="p-2">Check Out</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockAttendance.map(att => (
                  <tr key={att.id}>
                    <td className="p-2 fw-semibold">#{att.employeeId}</td>
                    <td className="p-2">{att.employeeName}</td>
                    <td className="p-2">{att.date}</td>
                    <td className="p-2 text-muted">{att.checkIn || '--:--'}</td>
                    <td className="p-2 text-muted">{att.checkOut || '--:--'}</td>
                    <td className="p-2">
                      <span className={`badge-custom ${att.status === 'Present' ? 'badge-present' : 'badge-absent'}`}>{att.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'payroll' && (
            <table className="table table-bordered table-sm align-middle text-nowrap" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr className="bg-light">
                  <th className="p-2">Emp ID</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Month</th>
                  <th className="p-2">Basic</th>
                  <th className="p-2">Allowance</th>
                  <th className="p-2">Deduction</th>
                  <th className="p-2">Net Pay</th>
                </tr>
              </thead>
              <tbody>
                {mockPayroll.map(pay => (
                  <tr key={pay.id}>
                    <td className="p-2 fw-semibold">#{pay.employeeId}</td>
                    <td className="p-2">{pay.employeeName}</td>
                    <td className="p-2 text-muted">{pay.month}</td>
                    <td className="p-2">{formatCurrency(pay.baseSalary)}</td>
                    <td className="p-2 text-success">+{formatCurrency(pay.allowance)}</td>
                    <td className="p-2 text-danger">-{formatCurrency(pay.deduction)}</td>
                    <td className="p-2 fw-bold text-primary">{formatCurrency(pay.netSalary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
