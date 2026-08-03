import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FaCalendarPlus, FaHistory, FaCheckDouble, FaCalendarCheck, FaThumbsUp, FaThumbsDown } from 'react-icons/fa';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { leaveService } from '../../services/leave';
import { formatDate, calculateDaysDiff } from '../../utils/formatters';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';

// Validation Schema
const leaveSchema = yup.object().shape({
  type: yup.string().required('Leave Category is required.'),
  startDate: yup.string().required('Start date is required.'),
  endDate: yup.string()
    .required('End date is required.')
    .test('date-order', 'End date cannot be prior to start date.', function(value) {
      const { startDate } = this.parent;
      if (!startDate || !value) return true;
      return new Date(value) >= new Date(startDate);
    }),
  reason: yup.string().min(5, 'Reason must be at least 5 characters.').required('Reason is required.')
});

export const LeaveManager = () => {
  const { user, isAdmin, isHR } = useAuth();
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState('history'); // history, apply, approvals
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Data States
  const [balances, setBalances] = useState([]);
  const [history, setHistory] = useState([]);
  const [approvals, setApprovals] = useState([]);

  const showApprovalsTab = isAdmin || isHR;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(leaveSchema),
    defaultValues: {
      type: 'Casual Leave'
    }
  });

  // Watch dates to show duration preview
  const watchStartDate = watch('startDate');
  const watchEndDate = watch('endDate');
  const [durationPreview, setDurationPreview] = useState(0);

  useEffect(() => {
    if (watchStartDate && watchEndDate && new Date(watchEndDate) >= new Date(watchStartDate)) {
      setDurationPreview(calculateDaysDiff(watchStartDate, watchEndDate));
    } else {
      setDurationPreview(0);
    }
  }, [watchStartDate, watchEndDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load balances
      const leaveBalances = await leaveService.getLeaveBalance(user.employeeId);
      setBalances(leaveBalances);

      // Load history
      const leaveHistory = await leaveService.getEmployeeLeaves(user.employeeId);
      setHistory(leaveHistory);

      // Load approvals if Admin/HR
      if (showApprovalsTab) {
        const leaveApprovals = await leaveService.getAllLeaves({ status: 'Pending' });
        setApprovals(leaveApprovals);
      }
    } catch (err) {
      showToast(err.message || "Failed to load leave records.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [showApprovalsTab]);

  const handleApplyLeave = async (data) => {
    setSubmitting(true);
    try {
      await leaveService.applyLeave({
        ...data,
        employeeId: user.employeeId
      });
      showToast("Leave application filed successfully!", "success");
      reset();
      setActiveTab('history');
      loadData();
    } catch (err) {
      showToast(err.message || "Failed to file leave application.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprovalAction = async (id, action) => {
    setLoading(true);
    try {
      const statusText = action === 'approve' ? 'Approved' : 'Rejected';
      await leaveService.approveRejectLeave(id, statusText, user.name);
      showToast(`Leave request was ${statusText.toLowerCase()}!`, "success");
      loadData();
    } catch (err) {
      showToast(err.message || "Operation failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Leaves' }]} />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Leave Manager</h2>
          <p className="text-muted m-0">Apply for leaves, view balances, and approve employee logs.</p>
        </div>
      </div>

      {/* Leave Balances Grid (Always Visible) */}
      {!loading && (
        <div className="row g-3 mb-4">
          {balances.map((b, i) => (
            <div key={i} className="col-12 col-md-4">
              <div 
                className="card-custom p-3 d-flex align-items-center justify-content-between"
                style={{ borderLeft: '4px solid var(--primary-color)' }}
              >
                <div>
                  <span className="text-muted text-uppercase fw-bold font-display" style={{ fontSize: '0.7rem' }}>
                    {b.type}
                  </span>
                  <h3 className="my-1 font-display fw-bold" style={{ fontSize: '1.5rem' }}>
                    {b.available} <span className="text-muted" style={{ fontSize: '0.85rem' }}>/ {b.total} Days Available</span>
                  </h3>
                </div>
                <div 
                  className="rounded-circle d-flex align-items-center justify-content-center text-primary"
                  style={{ width: '44px', height: '44px', backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                >
                  <FaCalendarCheck />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="card-custom p-2 mb-4 bg-light bg-opacity-25" style={{ borderRadius: 'var(--border-radius-md)' }}>
        <ul className="nav nav-pills gap-1 m-0 border-0 list-unstyled d-flex">
          <li>
            <button 
              className={`btn btn-sm px-4 py-2 border-0 ${activeTab === 'history' ? 'btn-primary' : 'text-secondary'}`}
              onClick={() => setActiveTab('history')}
            >
              <FaHistory className="me-1" /> Leave Log
            </button>
          </li>
          <li>
            <button 
              className={`btn btn-sm px-4 py-2 border-0 ${activeTab === 'apply' ? 'btn-primary' : 'text-secondary'}`}
              onClick={() => setActiveTab('apply')}
            >
              <FaCalendarPlus className="me-1" /> Apply Leave
            </button>
          </li>
          {showApprovalsTab && (
            <li>
              <button 
                className={`btn btn-sm px-4 py-2 border-0 position-relative ${activeTab === 'approvals' ? 'btn-primary' : 'text-secondary'}`}
                onClick={() => setActiveTab('approvals')}
              >
                <FaCheckDouble className="me-1" /> Approvals
                {approvals.length > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {approvals.length}
                  </span>
                )}
              </button>
            </li>
          )}
        </ul>
      </div>

      {/* Tabs Content */}
      {loading ? (
        <div className="text-center py-5">
          <Loader size="lg" text="Syncing leave logs..." />
        </div>
      ) : (
        <div className="animated-fade-in">
          {/* TAB 1: HISTORY */}
          {activeTab === 'history' && (
            <div className="table-custom-wrapper">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>Emp Name</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5">No leave applications filed yet.</td>
                    </tr>
                  ) : (
                    history.map((l) => (
                      <tr key={l.id}>
                        <td className="fw-semibold">{l.employeeName}</td>
                        <td className="text-secondary">{l.type}</td>
                        <td className="fw-medium">{calculateDaysDiff(l.startDate, l.endDate)} Days</td>
                        <td className="text-muted">{formatDate(l.startDate)}</td>
                        <td className="text-muted">{formatDate(l.endDate)}</td>
                        <td className="text-muted text-truncate" style={{ maxWidth: '150px' }}>{l.reason}</td>
                        <td>
                          <span 
                            className={`badge-custom ${
                              l.status === 'Approved' ? 'badge-present' :
                              l.status === 'Rejected' ? 'badge-absent' :
                              'badge-pending'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: APPLY FORM */}
          {activeTab === 'apply' && (
            <div className="card-custom p-4 max-width-form">
              <form onSubmit={handleSubmit(handleApplyLeave)}>
                <div className="row g-3">
                  {/* Category */}
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Leave Type / Category</label>
                    <select
                      className={`form-select border-color ${errors.type ? 'is-invalid' : ''}`}
                      {...register('type')}
                      disabled={submitting}
                    >
                      <option value="Casual Leave">Casual Leave</option>
                      <option value="Medical Leave">Medical Leave</option>
                      <option value="Earned Leave">Earned Leave</option>
                    </select>
                    {errors.type && <div className="invalid-feedback">{errors.type.message}</div>}
                  </div>

                  {/* Start / End Dates */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Start Date</label>
                    <input
                      type="date"
                      className={`form-control border-color ${errors.startDate ? 'is-invalid' : ''}`}
                      {...register('startDate')}
                      disabled={submitting}
                    />
                    {errors.startDate && <div className="invalid-feedback">{errors.startDate.message}</div>}
                  </div>

                  <div className="col-12 col-sm-6">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>End Date</label>
                    <input
                      type="date"
                      className={`form-control border-color ${errors.endDate ? 'is-invalid' : ''}`}
                      {...register('endDate')}
                      disabled={submitting}
                    />
                    {errors.endDate && <div className="invalid-feedback">{errors.endDate.message}</div>}
                  </div>

                  {/* Duration preview */}
                  {durationPreview > 0 && (
                    <div className="col-12">
                      <div className="alert alert-secondary py-2 px-3 m-0" style={{ fontSize: '0.85rem' }}>
                        Requested Duration: <span className="fw-bold text-primary">{durationPreview} Calendar Days</span>
                      </div>
                    </div>
                  )}

                  {/* Reason */}
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Reason for Leave</label>
                    <textarea
                      className={`form-control border-color ${errors.reason ? 'is-invalid' : ''}`}
                      rows="3"
                      placeholder="Specify your reason..."
                      {...register('reason')}
                      disabled={submitting}
                    />
                    {errors.reason && <div className="invalid-feedback">{errors.reason.message}</div>}
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 border-top mt-4 pt-3">
                  <button
                    type="button"
                    className="btn btn-secondary px-4 border-0"
                    onClick={() => setActiveTab('history')}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary px-4 border-0 d-flex align-items-center gap-2"
                    disabled={submitting}
                  >
                    {submitting ? <Loader size="sm" text="" /> : <>File Request</>}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: APPROVALS (ADMIN/HR) */}
          {activeTab === 'approvals' && (
            <div className="table-custom-wrapper">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>Emp ID</th>
                    <th>Name</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Dates</th>
                    <th>Reason</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {approvals.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5">No pending leave requests to approve.</td>
                    </tr>
                  ) : (
                    approvals.map((app) => (
                      <tr key={app.id}>
                        <td className="fw-semibold">#{app.employeeId}</td>
                        <td className="fw-medium">{app.employeeName}</td>
                        <td>{app.type}</td>
                        <td className="fw-semibold">{calculateDaysDiff(app.startDate, app.endDate)} Days</td>
                        <td className="text-muted" style={{ fontSize: '0.8rem' }}>
                          {formatDate(app.startDate)} - {formatDate(app.endDate)}
                        </td>
                        <td className="text-muted text-truncate" style={{ maxWidth: '150px' }}>{app.reason}</td>
                        <td className="text-end">
                          <div className="d-flex gap-2 justify-content-end">
                            <button 
                              className="btn btn-success btn-sm py-1.5 px-3 border-0 d-flex align-items-center gap-1"
                              onClick={() => handleApprovalAction(app.id, 'approve')}
                            >
                              <FaThumbsUp /> Accept
                            </button>
                            <button 
                              className="btn btn-danger btn-sm py-1.5 px-3 border-0 d-flex align-items-center gap-1"
                              onClick={() => handleApprovalAction(app.id, 'reject')}
                            >
                              <FaThumbsDown /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <style>{`
        .max-width-form {
          max-width: 600px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default LeaveManager;
