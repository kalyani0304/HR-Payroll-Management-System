import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FaUserCircle, FaEdit, FaKey, FaPhone, FaMapMarkerAlt, FaEnvelope, FaBriefcase, FaCalendarAlt } from 'react-icons/fa';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { employeeService } from '../../services/employee';
import { authService } from '../../services/auth';
import { formatDate } from '../../utils/formatters';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';

// Validation Schema for Edit Profile
const editProfileSchema = yup.object().shape({
  phone: yup.string().required('Phone number is required.'),
  address: yup.string().required('Address details are required.')
});

// Validation Schema for Password Change
const passwordSchema = yup.object().shape({
  oldPassword: yup.string().required('Old password is required.'),
  password: yup.string().min(6, 'Password must be at least 6 characters.').required('New password is required.'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Passwords must match.')
    .required('Confirm password is required.')
});

export const Profile = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState('details'); // details, edit, password
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Edit Profile Form
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors }
  } = useForm({
    resolver: yupResolver(editProfileSchema)
  });

  // Change Password Form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors }
  } = useForm({
    resolver: yupResolver(passwordSchema)
  });

  const fetchProfile = async () => {
    if (!user?.employeeId) return;
    setLoading(true);
    try {
      const emp = await employeeService.getEmployeeById(user.employeeId);
      setEmployee(emp);
      resetEdit({
        phone: emp.phone,
        address: emp.address
      });
    } catch (err) {
      showToast(err.message || "Failed to load profile details.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const onUpdateProfile = async (data) => {
    setSubmitting(true);
    try {
      await employeeService.updateEmployee(user.employeeId, {
        ...employee,
        phone: data.phone,
        address: data.address
      });
      showToast("Profile updated successfully!", "success");
      fetchProfile();
      setActiveTab('details');
    } catch (err) {
      showToast(err.message || "Failed to update profile.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const onUpdatePassword = async (data) => {
    setSubmitting(true);
    try {
      // Simulate verifying old password and setting new password
      // Since mock token reset helper is available:
      await authService.resetPassword(`mock-token-${user.id}`, data.password);
      showToast("Password changed successfully!", "success");
      resetPassword();
      setActiveTab('details');
    } catch (err) {
      showToast(err.message || "Failed to update password.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Loader size="lg" text="Syncing user profile..." />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Profile' }]} />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">My Account</h2>
          <p className="text-muted m-0">Manage your profile credentials and residential address details.</p>
        </div>
      </div>

      <div className="row g-4 max-width-container">
        {/* Left avatar badge */}
        <div className="col-12 col-md-4">
          <div className="card-custom p-4 text-center">
            <div 
              className="rounded-circle bg-primary-subtle border border-primary d-inline-flex align-items-center justify-content-center text-primary fw-bold mb-3"
              style={{ width: '96px', height: '96px', fontSize: '2.5rem' }}
            >
              {employee.name[0]}
            </div>
            <h3 className="font-display fw-bold h4 mb-1">{employee.name}</h3>
            <p className="text-primary-color fw-medium mb-3" style={{ color: 'var(--primary-color)', fontSize: '0.9rem' }}>{employee.role}</p>
            <span className="badge bg-secondary px-3 py-1.5 rounded-pill font-display" style={{ fontSize: '0.75rem' }}>
              {user?.role} Portal
            </span>
          </div>
        </div>

        {/* Right Tab panel */}
        <div className="col-12 col-md-8">
          <div className="card-custom p-4">
            {/* Tabs List */}
            <div className="d-flex gap-2 border-bottom pb-2 mb-4">
              <button 
                className={`btn btn-sm px-3 py-2 border-0 ${activeTab === 'details' ? 'btn-primary' : 'text-secondary'}`}
                onClick={() => setActiveTab('details')}
              >
                Profile Info
              </button>
              <button 
                className={`btn btn-sm px-3 py-2 border-0 ${activeTab === 'edit' ? 'btn-primary' : 'text-secondary'}`}
                onClick={() => setActiveTab('edit')}
              >
                <FaEdit className="me-1" /> Edit Profile
              </button>
              <button 
                className={`btn btn-sm px-3 py-2 border-0 ${activeTab === 'password' ? 'btn-primary' : 'text-secondary'}`}
                onClick={() => setActiveTab('password')}
              >
                <FaKey className="me-1" /> Security
              </button>
            </div>

            {/* TAB CONTENT: DETAILS */}
            {activeTab === 'details' && (
              <div className="row g-3" style={{ fontSize: '0.9rem' }}>
                <div className="col-12 col-sm-6">
                  <div className="d-flex align-items-center gap-2 text-muted mb-1">
                    <FaEnvelope className="text-primary" /> <span>Work Email</span>
                  </div>
                  <div className="fw-semibold text-secondary" style={{ color: 'var(--text-primary)' }}>{employee.email}</div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="d-flex align-items-center gap-2 text-muted mb-1">
                    <FaPhone className="text-primary" /> <span>Phone Number</span>
                  </div>
                  <div className="fw-semibold text-secondary" style={{ color: 'var(--text-primary)' }}>{employee.phone}</div>
                </div>
                <div className="col-12 col-sm-6 mt-3">
                  <div className="d-flex align-items-center gap-2 text-muted mb-1">
                    <FaBriefcase className="text-primary" /> <span>Department</span>
                  </div>
                  <div className="fw-semibold text-secondary" style={{ color: 'var(--text-primary)' }}>{employee.department}</div>
                </div>
                <div className="col-12 col-sm-6 mt-3">
                  <div className="d-flex align-items-center gap-2 text-muted mb-1">
                    <FaCalendarAlt className="text-primary" /> <span>Date of Joining</span>
                  </div>
                  <div className="fw-semibold text-secondary" style={{ color: 'var(--text-primary)' }}>{formatDate(employee.dateOfJoining)}</div>
                </div>
                <div className="col-12 mt-3">
                  <div className="d-flex align-items-center gap-2 text-muted mb-1">
                    <FaMapMarkerAlt className="text-primary" /> <span>Residential Address</span>
                  </div>
                  <div className="fw-semibold text-secondary" style={{ color: 'var(--text-primary)' }}>{employee.address}</div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: EDIT */}
            {activeTab === 'edit' && (
              <form onSubmit={handleEditSubmit(onUpdateProfile)}>
                <div className="row g-3">
                  {/* Phone */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Phone Number</label>
                    <input
                      type="text"
                      className={`form-control border-color ${editErrors.phone ? 'is-invalid' : ''}`}
                      {...registerEdit('phone')}
                      disabled={submitting}
                    />
                    {editErrors.phone && <div className="invalid-feedback">{editErrors.phone.message}</div>}
                  </div>
                  {/* Address */}
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Address</label>
                    <textarea
                      className={`form-control border-color ${editErrors.address ? 'is-invalid' : ''}`}
                      rows="3"
                      {...registerEdit('address')}
                      disabled={submitting}
                    />
                    {editErrors.address && <div className="invalid-feedback">{editErrors.address.message}</div>}
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 border-top mt-4 pt-3">
                  <button type="button" className="btn btn-secondary border-0" onClick={() => setActiveTab('details')} disabled={submitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary border-0 d-flex align-items-center gap-2" disabled={submitting}>
                    {submitting ? <Loader size="sm" text="" /> : <>Save Settings</>}
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: PASSWORD */}
            {activeTab === 'password' && (
              <form onSubmit={handlePasswordSubmit(onUpdatePassword)}>
                <div className="row g-3">
                  {/* Old Password */}
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Old Password</label>
                    <input
                      type="password"
                      className={`form-control border-color ${passwordErrors.oldPassword ? 'is-invalid' : ''}`}
                      placeholder="••••••••"
                      {...registerPassword('oldPassword')}
                      disabled={submitting}
                    />
                    {passwordErrors.oldPassword && <div className="invalid-feedback">{passwordErrors.oldPassword.message}</div>}
                  </div>
                  {/* New Password */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>New Password</label>
                    <input
                      type="password"
                      className={`form-control border-color ${passwordErrors.password ? 'is-invalid' : ''}`}
                      placeholder="••••••••"
                      {...registerPassword('password')}
                      disabled={submitting}
                    />
                    {passwordErrors.password && <div className="invalid-feedback">{passwordErrors.password.message}</div>}
                  </div>
                  {/* Confirm Password */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Confirm New Password</label>
                    <input
                      type="password"
                      className={`form-control border-color ${passwordErrors.confirmPassword ? 'is-invalid' : ''}`}
                      placeholder="••••••••"
                      {...registerPassword('confirmPassword')}
                      disabled={submitting}
                    />
                    {passwordErrors.confirmPassword && <div className="invalid-feedback">{passwordErrors.confirmPassword.message}</div>}
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 border-top mt-4 pt-3">
                  <button type="button" className="btn btn-secondary border-0" onClick={() => setActiveTab('details')} disabled={submitting}>Cancel</button>
                  <button type="submit" className="btn btn-primary border-0 d-flex align-items-center gap-2" disabled={submitting}>
                    {submitting ? <Loader size="sm" text="" /> : <>Change Credentials</>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .max-width-container {
          max-width: 900px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default Profile;
