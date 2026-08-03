import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { FaUser, FaEnvelope, FaLock, FaPhoneAlt, FaPlusCircle } from 'react-icons/fa';
import Loader from '../../components/Loader';

// Validation Schema
const registerSchema = yup.object().shape({
  name: yup.string().required('Full Name is required.'),
  email: yup.string().email('Please enter a valid email.').required('Email is required.'),
  phone: yup.string().required('Phone number is required.'),
  gender: yup.string().oneOf(['Male', 'Female', 'Other'], 'Please select a gender.').required('Gender is required.'),
  department: yup.string().required('Department selection is required.'),
  password: yup.string().min(6, 'Password must be at least 6 characters.').required('Password is required.')
});

export const Register = () => {
  const { register: registerContext } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      gender: 'Male',
      department: 'Engineering'
    }
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await registerContext(data);
      showToast("Account registered successfully! Please sign in.", "success");
      navigate('/login');
    } catch (err) {
      showToast(err.message || "Failed to register. Please check input values.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold text-center mb-4">Register Account</h3>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Name */}
        <div className="mb-3">
          <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Full Name</label>
          <div className="input-group">
            <span className="input-group-text border-end-0 border-color bg-transparent text-muted">
              <FaUser />
            </span>
            <input
              type="text"
              className={`form-control border-start-0 border-color ${errors.name ? 'is-invalid' : ''}`}
              placeholder="John Doe"
              {...register('name')}
              disabled={submitting}
            />
            {errors.name && (
              <div className="invalid-feedback">{errors.name.message}</div>
            )}
          </div>
        </div>

        {/* Email */}
        <div className="mb-3">
          <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Email Address</label>
          <div className="input-group">
            <span className="input-group-text border-end-0 border-color bg-transparent text-muted">
              <FaEnvelope />
            </span>
            <input
              type="email"
              className={`form-control border-start-0 border-color ${errors.email ? 'is-invalid' : ''}`}
              placeholder="john.doe@company.com"
              {...register('email')}
              disabled={submitting}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email.message}</div>
            )}
          </div>
        </div>

        {/* Phone */}
        <div className="mb-3">
          <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Phone Number</label>
          <div className="input-group">
            <span className="input-group-text border-end-0 border-color bg-transparent text-muted">
              <FaPhoneAlt />
            </span>
            <input
              type="text"
              className={`form-control border-start-0 border-color ${errors.phone ? 'is-invalid' : ''}`}
              placeholder="+91 98765 43210"
              {...register('phone')}
              disabled={submitting}
            />
            {errors.phone && (
              <div className="invalid-feedback">{errors.phone.message}</div>
            )}
          </div>
        </div>

        {/* Gender & Dept Grid */}
        <div className="row">
          <div className="col-6 mb-3">
            <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Gender</label>
            <select 
              className={`form-select border-color ${errors.gender ? 'is-invalid' : ''}`} 
              {...register('gender')}
              disabled={submitting}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            {errors.gender && (
              <div className="invalid-feedback">{errors.gender.message}</div>
            )}
          </div>
          <div className="col-6 mb-3">
            <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Department</label>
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
            {errors.department && (
              <div className="invalid-feedback">{errors.department.message}</div>
            )}
          </div>
        </div>

        {/* Password */}
        <div className="mb-4">
          <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Password</label>
          <div className="input-group">
            <span className="input-group-text border-end-0 border-color bg-transparent text-muted">
              <FaLock />
            </span>
            <input
              type="password"
              className={`form-control border-start-0 border-color ${errors.password ? 'is-invalid' : ''}`}
              placeholder="••••••••"
              {...register('password')}
              disabled={submitting}
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password.message}</div>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary w-100 py-2.5 d-flex align-items-center justify-content-center gap-2"
          disabled={submitting}
        >
          {submitting ? (
            <Loader size="sm" text="" />
          ) : (
            <>
              <FaPlusCircle /> Register
            </>
          )}
        </button>
      </form>

      {/* Login Link */}
      <div className="text-center mt-4" style={{ fontSize: '0.875rem' }}>
        <span className="text-muted">Already registered? </span>
        <Link to="/login" className="text-primary fw-medium text-decoration-none hover-primary">
          Sign in here
        </Link>
      </div>
    </div>
  );
};

export default Register;
