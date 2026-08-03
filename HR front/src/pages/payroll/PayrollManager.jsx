import React, { useState, useEffect } from 'react';
import { FaFileInvoiceDollar, FaCheckCircle, FaPrint, FaSearch, FaPlus, FaEye, FaCoins } from 'react-icons/fa';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { payrollService } from '../../services/payroll';
import { formatCurrency } from '../../utils/formatters';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';

export const PayrollManager = () => {
  const { user, isAdmin, isHR } = useAuth();
  const { showToast } = useToast();
  
  const canManage = isAdmin || isHR;
  
  const defaultMonth = "2026-07"; // Mock default month (previous month)
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [payrollList, setPayrollList] = useState([]);
  
  // Modals States
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generateMonth, setGenerateMonth] = useState("2026-08"); // default target to generate
  const [generateSubmitting, setGenerateSubmitting] = useState(false);

  // Pay Slip Modal
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState(null);
  
  const [payLoadingId, setPayLoadingId] = useState(null);

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const filters = { month: selectedMonth };
      
      // If employee, restrict list to their own records
      if (!canManage) {
        filters.employeeId = user.employeeId;
      }
      
      const data = await payrollService.getSalaryList(filters);
      setPayrollList(data);
    } catch (err) {
      showToast(err.message || "Failed to load payroll list.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, [selectedMonth, canManage]);

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    setGenerateSubmitting(true);
    try {
      await payrollService.generateSalary(generateMonth, user.name);
      showToast(`Payroll generated for ${generateMonth} successfully!`, "success");
      setShowGenerateModal(false);
      setSelectedMonth(generateMonth); // switch to the generated month view
    } catch (err) {
      showToast(err.message || "Failed to generate payroll.", "error");
    } finally {
      setGenerateSubmitting(false);
    }
  };

  const handlePaySalary = async (id) => {
    setPayLoadingId(id);
    try {
      await payrollService.paySalary(id);
      showToast("Salary status updated to Paid.", "success");
      fetchPayroll();
    } catch (err) {
      showToast(err.message || "Transaction update failed.", "error");
    } finally {
      setPayLoadingId(null);
    }
  };

  const handleViewSlip = (slip) => {
    setSelectedSlip(slip);
    setShowSlipModal(true);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  // Roster Filter Search (For Admin view)
  const filteredList = payrollList.filter(record => 
    record.employeeName.toLowerCase().includes(search.toLowerCase()) ||
    record.employeeId.toString().includes(search)
  );

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Payroll' }]} />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Payroll & Compensation</h2>
          <p className="text-muted m-0">
            {canManage ? "Calculate employee salaries, trigger payments, and audits." : "View your monthly salary statements and payslips."}
          </p>
        </div>
        {canManage && (
          <button 
            className="btn btn-primary d-flex align-items-center gap-2 border-0 shadow-sm"
            onClick={() => setShowGenerateModal(true)}
          >
            <FaPlus /> Generate Payroll
          </button>
        )}
      </div>

      {/* Roster Controls: Month Picker & Search */}
      <div className="card-custom p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-4">
            <label className="form-label font-display fw-medium mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase' }}>Select Pay Month</label>
            <input
              type="month"
              className="form-control border-color"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
          {canManage && (
            <div className="col-12 col-md-8 text-md-end mt-md-4">
              <div className="d-inline-block position-relative" style={{ width: '100%', maxWidth: '300px' }}>
                <span className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted" style={{ zIndex: 10 }}>
                  <FaSearch />
                </span>
                <input
                  type="text"
                  className="form-control border-color ps-5"
                  placeholder="Search by employee name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Salary List Table */}
      {loading ? (
        <div className="text-center py-5">
          <Loader size="lg" text="Fetching payroll statements..." />
        </div>
      ) : (
        <div className="table-custom-wrapper">
          <table className="table table-custom align-middle">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Employee Name</th>
                <th>Month</th>
                <th>Basic Salary</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center text-muted py-5">No payroll records generated for this month.</td>
                </tr>
              ) : (
                filteredList.map((slip) => (
                  <tr key={slip.id}>
                    <td className="fw-semibold">#{slip.employeeId}</td>
                    <td className="fw-medium">{slip.employeeName}</td>
                    <td className="text-muted">{slip.month}</td>
                    <td>{formatCurrency(slip.baseSalary)}</td>
                    <td className="text-success">+{formatCurrency(slip.allowance)}</td>
                    <td className="text-danger">-{formatCurrency(slip.deduction)}</td>
                    <td className="fw-bold text-primary">{formatCurrency(slip.netSalary)}</td>
                    <td>
                      <span className={`badge-custom ${slip.status === 'Paid' ? 'badge-present' : 'badge-pending'}`}>
                        {slip.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex gap-2 justify-content-end align-items-center">
                        <button 
                          className="btn btn-outline-primary btn-sm px-2.5 py-1.5 border-0 d-flex align-items-center gap-1"
                          onClick={() => handleViewSlip(slip)}
                          title="View Pay Slip"
                        >
                          <FaEye /> Payslip
                        </button>
                        
                        {canManage && slip.status === 'Pending' && (
                          <button 
                            className="btn btn-success btn-sm px-2.5 py-1.5 border-0 d-flex align-items-center gap-1"
                            onClick={() => handlePaySalary(slip.id)}
                            disabled={payLoadingId === slip.id}
                          >
                            {payLoadingId === slip.id ? <Loader size="sm" text="" /> : <><FaCoins /> Pay</>}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Generate Payroll Modal */}
      <Modal
        show={showGenerateModal}
        title="Generate Monthly Payroll"
        onClose={() => setShowGenerateModal(false)}
      >
        <form onSubmit={handleGeneratePayroll}>
          <div className="alert alert-warning py-2 px-3 mb-3" style={{ fontSize: '0.8rem', borderRadius: 'var(--border-radius-md)' }}>
            <strong>Important:</strong> Generating payroll will calculate salaries (basic + 10% allowance - 5% PF deduction) for all Active employees for the chosen month.
          </div>
          <div className="mb-4">
            <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Select Target Month</label>
            <input
              type="month"
              className="form-control border-color"
              value={generateMonth}
              onChange={(e) => setGenerateMonth(e.target.value)}
              required
            />
          </div>

          <div className="d-flex justify-content-end gap-2 border-top pt-3">
            <button 
              type="button" 
              className="btn btn-secondary border-0" 
              onClick={() => setShowGenerateModal(false)}
              disabled={generateSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary border-0 d-flex align-items-center gap-2"
              disabled={generateSubmitting}
            >
              {generateSubmitting ? <Loader size="sm" text="" /> : <>Trigger Computation</>}
            </button>
          </div>
        </form>
      </Modal>

      {/* Pay Slip Slip Detail Modal */}
      <Modal
        show={showSlipModal}
        title="Salary Statement Payslip"
        onClose={() => setShowSlipModal(false)}
        size="lg"
        footer={(
          <div className="d-flex justify-content-between w-100 align-items-center">
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>* Generated digitally. Signature not required.</div>
            <div className="d-flex gap-2">
              <button className="btn btn-secondary px-3 border-0" onClick={() => setShowSlipModal(false)}>Close</button>
              <button className="btn btn-primary px-3 border-0 d-flex align-items-center gap-2" onClick={handlePrintSlip}>
                <FaPrint /> Print Slip
              </button>
            </div>
          </div>
        )}
      >
        {selectedSlip && (
          <div className="p-3" id="printable-payslip">
            {/* Header branding */}
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-4">
              <div>
                <h4 className="font-display fw-bold text-primary mb-1">PEOPLESYNC TECHNOLOGIES</h4>
                <p className="text-muted m-0" style={{ fontSize: '0.8rem' }}>Tech Boulevard, Sector 62, Noida, UP, India</p>
              </div>
              <div className="text-end">
                <span className="badge bg-primary px-3 py-2 font-display text-uppercase" style={{ letterSpacing: '0.05em' }}>PAYSLIP RECORD</span>
                <div className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>Month: <strong>{selectedSlip.month}</strong></div>
              </div>
            </div>

            {/* Employee details row */}
            <div className="card border-color p-3 mb-4 bg-light bg-opacity-10">
              <div className="row g-3" style={{ fontSize: '0.85rem' }}>
                <div className="col-6 col-sm-3">
                  <span className="text-muted d-block">Employee Name:</span>
                  <span className="fw-semibold text-secondary" style={{ color: 'var(--text-primary)' }}>{selectedSlip.employeeName}</span>
                </div>
                <div className="col-6 col-sm-3">
                  <span className="text-muted d-block">Employee ID:</span>
                  <span className="fw-semibold">#{selectedSlip.employeeId}</span>
                </div>
                <div className="col-6 col-sm-3">
                  <span className="text-muted d-block">Payment Status:</span>
                  <span className={`fw-semibold text-uppercase ${selectedSlip.status === 'Paid' ? 'text-success' : 'text-warning'}`}>{selectedSlip.status}</span>
                </div>
                <div className="col-6 col-sm-3">
                  <span className="text-muted d-block">Paid Date:</span>
                  <span>{selectedSlip.paidDate || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Salary Calculation breakdown details */}
            <div className="row g-4 mb-4">
              {/* Earnings Table */}
              <div className="col-12 col-md-6">
                <h5 className="font-display fw-bold mb-2 text-success" style={{ fontSize: '0.9rem' }}>EARNINGS DETAILS</h5>
                <table className="table table-bordered table-sm" style={{ fontSize: '0.85rem' }}>
                  <tbody>
                    <tr>
                      <td className="p-2">Basic Salary</td>
                      <td className="p-2 text-end fw-medium">{formatCurrency(selectedSlip.baseSalary)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">House Rent Allowance (HRA)</td>
                      <td className="p-2 text-end text-success">+{formatCurrency(selectedSlip.allowance)}</td>
                    </tr>
                    <tr className="bg-light bg-opacity-25 fw-bold">
                      <td className="p-2">Gross Earnings</td>
                      <td className="p-2 text-end text-success">{formatCurrency(selectedSlip.baseSalary + selectedSlip.allowance)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Deductions Table */}
              <div className="col-12 col-md-6">
                <h5 className="font-display fw-bold mb-2 text-danger" style={{ fontSize: '0.9rem' }}>DEDUCTIONS DETAILS</h5>
                <table className="table table-bordered table-sm" style={{ fontSize: '0.85rem' }}>
                  <tbody>
                    <tr>
                      <td className="p-2">Provident Fund (PF 5% est)</td>
                      <td className="p-2 text-end text-danger">-{formatCurrency(selectedSlip.deduction)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Professional Tax</td>
                      <td className="p-2 text-end text-danger">₹0</td>
                    </tr>
                    <tr className="bg-light bg-opacity-25 fw-bold">
                      <td className="p-2">Total Deductions</td>
                      <td className="p-2 text-end text-danger">{formatCurrency(selectedSlip.deduction)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Net Salary Alert box */}
            <div className="alert alert-success d-flex justify-content-between align-items-center py-3 px-4 m-0" style={{ borderRadius: 'var(--border-radius-md)' }}>
              <div>
                <h5 className="m-0 font-display fw-bold text-success" style={{ fontSize: '1rem' }}>NET SALARY OUTPAYMENT</h5>
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>Credited directly to linked corporate bank account.</span>
              </div>
              <div className="text-end">
                <h4 className="m-0 font-display fw-bold text-success" style={{ fontSize: '1.75rem' }}>
                  {formatCurrency(selectedSlip.netSalary)}
                </h4>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Printable styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-payslip, #printable-payslip * {
            visibility: visible;
          }
          #printable-payslip {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default PayrollManager;
