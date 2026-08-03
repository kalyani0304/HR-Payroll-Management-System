import React, { useState, useEffect } from 'react';
import { FaFingerprint, FaClock, FaCheckCircle, FaHistory, FaCalendarAlt, FaEdit, FaSearch } from 'react-icons/fa';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { attendanceService } from '../../services/attendance';
import { db } from '../../utils/mockData';
import { formatDate } from '../../utils/formatters';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';

export const DailyAttendance = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const isEmployee = user?.role === 'Employee';
  const todayStr = new Date().toISOString().split('T')[0];

  // Employee Punch States
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [punchStatus, setPunchStatus] = useState({ checkedIn: false, checkedOut: false, record: null });
  const [punchLoading, setPunchLoading] = useState(false);
  const [personalHistory, setPersonalHistory] = useState([]);

  // Admin/HR states
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [attendanceList, setAttendanceList] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Override States
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [overrideForm, setOverrideForm] = useState({ checkIn: '', checkOut: '', status: 'Present' });
  const [overrideSubmitting, setOverrideSubmitting] = useState(false);

  // Clock Hook
  useEffect(() => {
    if (isEmployee) {
      const timer = setInterval(() => {
        setTime(new Date().toLocaleTimeString());
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isEmployee]);

  // Load employee punch status and history
  const loadEmployeeData = async () => {
    if (!isEmployee) return;
    setPunchLoading(true);
    try {
      const status = await attendanceService.getTodayStatus(user.employeeId);
      
      const checkedIn = !!status.checkIn;
      const checkedOut = !!status.checkOut;
      setPunchStatus({ checkedIn, checkedOut, record: status.id ? status : null });

      const history = await attendanceService.getEmployeeAttendanceHistory(user.employeeId);
      setPersonalHistory(history);
    } catch (err) {
      showToast(err.message || "Failed to load attendance info.", "error");
    } finally {
      setPunchLoading(false);
    }
  };

  // Load Admin/HR list
  const loadAdminRoster = async () => {
    if (isEmployee) return;
    setListLoading(true);
    try {
      const list = await attendanceService.getDailyAttendance(selectedDate);
      setAttendanceList(list);
    } catch (err) {
      showToast(err.message || "Failed to load roster.", "error");
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (isEmployee) {
      loadEmployeeData();
    } else {
      loadAdminRoster();
    }
  }, [selectedDate, isEmployee]);

  // Check In handler
  const handleCheckIn = async () => {
    setPunchLoading(true);
    try {
      await attendanceService.checkIn(user.employeeId);
      showToast("Checked In successfully! Shift started.", "success");
      loadEmployeeData();
    } catch (err) {
      showToast(err.message || "Punch check-in failed.", "error");
    } finally {
      setPunchLoading(false);
    }
  };

  // Check Out handler
  const handleCheckOut = async () => {
    setPunchLoading(true);
    try {
      await attendanceService.checkOut(user.employeeId);
      showToast("Checked Out successfully! Shift completed.", "success");
      loadEmployeeData();
    } catch (err) {
      showToast(err.message || "Punch check-out failed.", "error");
    } finally {
      setPunchLoading(false);
    }
  };

  // Roster Filter Search
  const filteredRoster = attendanceList.filter(record => 
    record.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.employeeId.toString().includes(searchQuery)
  );

  // Edit Action for HR
  const handleEditClick = (record) => {
    setSelectedRecord(record);
    setOverrideForm({
      checkIn: record.checkIn || '',
      checkOut: record.checkOut || '',
      status: record.status || 'Present'
    });
    setShowOverrideModal(true);
  };

  const handleOverrideSubmit = async (e) => {
    e.preventDefault();
    setOverrideSubmitting(true);
    try {
      await attendanceService.updateAttendance({
        id: selectedRecord.id,
        employeeId: selectedRecord.employeeId,
        date: selectedDate,
        checkIn: overrideForm.checkIn,
        checkOut: overrideForm.checkOut,
        status: overrideForm.status
      });
      showToast("Attendance record overridden successfully.", "success");
      setShowOverrideModal(false);
      loadAdminRoster();
    } catch (err) {
      showToast(err.message || "Failed to update record.", "error");
    } finally {
      setOverrideSubmitting(false);
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Attendance' }]} />

      {/* Title */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Attendance Manager</h2>
          <p className="text-muted m-0">
            {isEmployee ? "Punch in your daily shifts and view history logs." : "Review and override employees daily attendance rosters."}
          </p>
        </div>
      </div>

      {isEmployee ? (
        // EMPLOYEE VIEW: Punch Console & Personal Logs
        <div className="row g-4 max-width-container">
          <div className="col-12 col-md-5">
            {/* Punch Console Card */}
            <div className="card-custom p-4 text-center h-100 d-flex flex-column align-items-center justify-content-center">
              <div 
                className="rounded-circle d-flex align-items-center justify-content-center text-primary mb-3 bg-primary-subtle"
                style={{ width: '70px', height: '70px', fontSize: '2rem' }}
              >
                <FaFingerprint />
              </div>
              <h3 className="font-display fw-bold h4 mb-1">Shift Console</h3>
              <div className="text-muted mb-4 d-flex align-items-center gap-1 font-display" style={{ fontSize: '0.9rem' }}>
                <FaClock /> <span>{time}</span>
              </div>

              {punchLoading ? (
                <Loader size="sm" text="Recording punch status..." />
              ) : (
                <div className="d-flex flex-column gap-3 w-100">
                  {/* Punch Button Flow */}
                  {!punchStatus.checkedIn ? (
                    <button 
                      className="btn btn-primary py-3 border-0 shadow" 
                      onClick={handleCheckIn}
                      style={{ fontSize: '1rem', fontWeight: 600 }}
                    >
                      Punch Check-In
                    </button>
                  ) : !punchStatus.checkedOut ? (
                    <div className="d-flex flex-column gap-2">
                      <div className="alert alert-success py-2 px-3 d-flex align-items-center gap-2 justify-content-center m-0" style={{ fontSize: '0.85rem' }}>
                        <FaCheckCircle /> Checked in at {punchStatus.record?.checkIn || '09:00 AM'}
                      </div>
                      <button 
                        className="btn btn-danger py-3 border-0 shadow mt-2" 
                        onClick={handleCheckOut}
                        style={{ fontSize: '1rem', fontWeight: 600 }}
                      >
                        Punch Check-Out
                      </button>
                    </div>
                  ) : (
                    <div className="alert alert-secondary py-3 px-3 d-flex flex-column align-items-center gap-1 justify-content-center m-0" style={{ fontSize: '0.875rem' }}>
                      <div className="d-flex align-items-center gap-2 fw-bold text-secondary">
                        <FaCheckCircle /> Shift Completed
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                        In: {punchStatus.record?.checkIn} | Out: {punchStatus.record?.checkOut}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Personal Logs Table */}
          <div className="col-12 col-md-7">
            <div className="card-custom p-4 h-100">
              <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
                <FaHistory className="text-primary" /> Personal Monthly Log
              </h4>
              <div className="table-responsive" style={{ maxHeight: '350px' }}>
                <table className="table align-middle m-0" style={{ fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                      <th>Date</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {personalHistory.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center text-muted py-4">No attendance records logged for this month.</td>
                      </tr>
                    ) : (
                      personalHistory.map((h) => (
                        <tr key={h.id}>
                          <td>{formatDate(h.date)}</td>
                          <td className="text-muted">{h.checkIn || '--:--'}</td>
                          <td className="text-muted">{h.checkOut || '--:--'}</td>
                          <td>
                            <span 
                              className={`badge-custom ${
                                h.status === 'Present' ? 'badge-present' :
                                h.status === 'Absent' ? 'badge-absent' :
                                'badge-leave'
                              }`}
                            >
                              {h.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // ADMIN / HR VIEW: Date Picker and Daily Roster
        <div>
          {/* Controls: Date Picker & Search bar */}
          <div className="card-custom p-3 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-4">
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0 border-color text-muted">
                    <FaCalendarAlt />
                  </span>
                  <input
                    type="date"
                    className="form-control border-start-0 border-color"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-12 col-md-8 text-md-end">
                <div className="d-inline-block position-relative" style={{ width: '100%', maxWidth: '300px' }}>
                  <span className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted" style={{ zIndex: 10 }}>
                    <FaSearch />
                  </span>
                  <input
                    type="text"
                    className="form-control border-color ps-5"
                    placeholder="Search employee by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Roster List Table */}
          {listLoading ? (
            <div className="text-center py-5">
              <Loader size="lg" text="Loading attendance roster..." />
            </div>
          ) : (
            <div className="table-custom-wrapper">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th>Emp ID</th>
                    <th>Name</th>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRoster.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5">No attendance records found for this date.</td>
                    </tr>
                  ) : (
                    filteredRoster.map((record) => (
                      <tr key={record.id}>
                        <td className="fw-semibold text-primary">#{record.employeeId}</td>
                        <td className="fw-medium">{record.employeeName}</td>
                        <td className="text-muted">{formatDate(record.date)}</td>
                        <td className="text-muted">{record.checkIn || '--:--'}</td>
                        <td className="text-muted">{record.checkOut || '--:--'}</td>
                        <td>
                          <span 
                            className={`badge-custom ${
                              record.status === 'Present' ? 'badge-present' :
                              record.status === 'Absent' ? 'badge-absent' :
                              'badge-leave'
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn btn-outline-secondary btn-sm p-1 border-0"
                            onClick={() => handleEditClick(record)}
                            title="Override Log"
                          >
                            <FaEdit />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Override Modal */}
          <Modal
            show={showOverrideModal}
            title={`Override Attendance: ${selectedRecord?.employeeName}`}
            onClose={() => setShowOverrideModal(false)}
          >
            <form onSubmit={handleOverrideSubmit}>
              <div className="mb-3">
                <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Status</label>
                <select 
                  className="form-select border-color"
                  value={overrideForm.status}
                  onChange={(e) => setOverrideForm({ ...overrideForm, status: e.target.value })}
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>

              {overrideForm.status === 'Present' && (
                <div className="row">
                  <div className="col-6 mb-3">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Check In</label>
                    <input 
                      type="text" 
                      className="form-control border-color" 
                      placeholder="09:00 AM"
                      value={overrideForm.checkIn}
                      onChange={(e) => setOverrideForm({ ...overrideForm, checkIn: e.target.value })}
                    />
                  </div>
                  <div className="col-6 mb-3">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Check Out</label>
                    <input 
                      type="text" 
                      className="form-control border-color" 
                      placeholder="06:00 PM"
                      value={overrideForm.checkOut}
                      onChange={(e) => setOverrideForm({ ...overrideForm, checkOut: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-end gap-2 border-top pt-3 mt-4">
                <button 
                  type="button" 
                  className="btn btn-secondary border-0" 
                  onClick={() => setShowOverrideModal(false)}
                  disabled={overrideSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary border-0 d-flex align-items-center gap-2"
                  disabled={overrideSubmitting}
                >
                  {overrideSubmitting ? <Loader size="sm" text="" /> : <>Apply Override</>}
                </button>
              </div>
            </form>
          </Modal>
        </div>
      )}

      <style>{`
        .max-width-container {
          max-width: 900px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default DailyAttendance;
