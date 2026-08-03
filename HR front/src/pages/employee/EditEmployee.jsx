import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import useToast from '../../hooks/useToast';
import { employeeService } from '../../services/employee';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';
import { FaSave, FaArrowLeft } from 'react-icons/fa';

// Validation Schema
const employeeSchema = yup.object().shape({
  name: yup.string().required('Full Name is required.'),
  email: yup.string().email('Please enter a valid email.').required('Email is required.'),
  phone: yup.string().required('Phone number is required.'),
  gender: yup.string().oneOf(['Male', 'Female', 'Other'], 'Please select a gender.').required('Gender is required.'),
  department: yup.string().required('Department selection is required.'),
  role: yup.string().required('Designation/Role is required.'),
  salary: yup.number()
    .typeError('Salary must be a numeric amount.')
    .positive('Salary must be positive.')
    .required('Salary rate is required.'),
  status: yup.string().oneOf(['Active', 'Inactive']).required('Status is required.'),
  address: yup.string().required('Address details are required.')
});

export const EditEmployee = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(employeeSchema)
  });

  useEffect(() => {
    const fetchEmployee = async () => {
      setLoading(true);
      try {
        const emp = await employeeService.getEmployeeById(id);
        reset(emp);
      } catch (err) {
        showToast(err.message || "Failed to load employee details.", "error");
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, reset, navigate]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await employeeService.updateEmployee(id, data);
      showToast("Employee details updated successfully!", "success");
      navigate('/employees');
    } catch (err) {
      showToast(err.message || "Failed to update employee details.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Loader size="lg" text="Fetching employee details..." />
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumb 
        items={[
          { label: 'Dashboard', path: '/' },
          { label: 'Employees', path: '/employees' },
          { label: 'Edit Employee' }
        ]} 
      />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Edit Employee Profile</h2>
          <p className="text-muted m-0">Modify database record for employee #{id}.</p>
        </div>
        <button 
          className="btn btn-secondary border-0 d-flex align-items-center gap-2"
          onClick={() => navigate('/employees')}
          disabled={submitting}
        >
          <FaArrowLeft /> Back to List
        </button>
      </div>

      {/* Form Card */}
      <div className="card-custom p-4 max-width-container">
        <form onSubmit={handleSubmit(onSubmit)}>
          <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2">Personal Details</h4>
          <div className="row g-3 mb-4">
            {/* Full Name */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Full Name</label>
              <input
                type="text"
                className={`form-control border-color ${errors.name ? 'is-invalid' : ''}`}
                {...register('name')}
                disabled={submitting}
              />
              {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
            </div>

            {/* Email */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Email Address</label>
              <input
                type="email"
                className={`form-control border-color ${errors.email ? 'is-invalid' : ''}`}
                {...register('email')}
                disabled={submitting}
              />
              {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
            </div>

            {/* Phone */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Phone Number</label>
              <input
                type="text"
                className={`form-control border-color ${errors.phone ? 'is-invalid' : ''}`}
                {...register('phone')}
                disabled={submitting}
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone.message}</div>}
            </div>

            {/* Gender */}
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Gender</label>
              <select
                className={`form-select border-color ${errors.gender ? 'is-invalid' : ''}`}
                {...register('gender')}
                disabled={submitting}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <div className="invalid-feedback">{errors.gender.message}</div>}
            </div>

            {/* Address */}
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Address</label>
              <textarea
                className={`form-control border-color ${errors.address ? 'is-invalid' : ''}`}
                rows="2"
                {...register('address')}
                disabled={submitting}
              />
              {errors.address && <div className="invalid-feedback">{errors.address.message}</div>}
            </div>
          </div>

          <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2">Job & Salary Details</h4>
          <div className="row g-3 mb-4">
            {/* Department */}
            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Department</label>
              <select
                className={`form-select border-color ${errors.department ? 'is-invalid' : ''}`}
                {...register('department')}
                disabled={submitting}
              >
                <option value="Engineering">Engineering</option>
                <option value="Human Resources">HR</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
              </select>
              {errors.department && <div className="invalid-feedback">{errors.department.message}</div>}
            </div>

            {/* Designation/Role */}
            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Designation/Role</label>
              <input
                type="text"
                className={`form-control border-color ${errors.role ? 'is-invalid' : ''}`}
                {...register('role')}
                disabled={submitting}
              />
              {errors.role && <div className="invalid-feedback">{errors.role.message}</div>}
            </div>

            {/* Base Salary */}
            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Base Salary (₹ Monthly)</label>
              <input
                type="number"
                className={`form-control border-color ${errors.salary ? 'is-invalid' : ''}`}
                {...register('salary')}
                disabled={submitting}
              />
              {errors.salary && <div className="invalid-feedback">{errors.salary.message}</div>}
            </div>

            {/* Status */}
            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Status</label>
              <select
                className={`form-select border-color ${errors.status ? 'is-invalid' : ''}`}
                {...register('status')}
                disabled={submitting}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              {errors.status && <div className="invalid-feedback">{errors.status.message}</div>}
            </div>
          </div>

          {/* Submit */}
          <div className="d-flex justify-content-end gap-2 border-top pt-3">
            <button
              type="button"
              className="btn btn-secondary px-4 border-0"
              onClick={() => navigate('/employees')}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary px-4 border-0 d-flex align-items-center gap-2"
              disabled={submitting}
            >
              {submitting ? <Loader size="sm" text="" /> : <><FaSave /> Save Changes</>}
            </button>
          </div>
        </form>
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

export default EditEmployee;
