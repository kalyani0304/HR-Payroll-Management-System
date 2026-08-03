import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';
import Loader from '../../components/Loader';

// Validation Schema
const loginSchema = yup.object().shape({
  email: yup.string().email('Please enter a valid email.').required('Email is required.'),
  password: yup.string().min(6, 'Password must be at least 6 characters.').required('Password is required.')
});

export const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await login(data.email, data.password);
      showToast("Logged in successfully!", "success");
      navigate(from, { replace: true });
    } catch (err) {
      showToast(err.message || "Failed to log in. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold text-center mb-4">Sign In</h3>
      
      {/* Demo Credentials Alert Box */}
      <div className="alert alert-info py-2 px-3 mb-4" style={{ fontSize: '0.8rem', borderRadius: 'var(--border-radius-md)' }}>
        <div className="fw-bold mb-1">Demo Credentials:</div>
        <div>Admin: <code>admin@peoplesync.com</code> / <code>admin123</code></div>
        <div>HR: <code>hr@peoplesync.com</code> / <code>hr123</code></div>
        <div>Employee: <code>employee@peoplesync.com</code> / <code>employee123</code></div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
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
              placeholder="name@company.com"
              {...register('email')}
              disabled={submitting}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email.message}</div>
            )}
          </div>
        </div>

        {/* Password */}
        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label className="form-label font-display fw-medium mb-0" style={{ fontSize: '0.875rem' }}>Password</label>
            <Link to="/forgot-password" style={{ fontSize: '0.75rem', textDecoration: 'none' }} className="text-primary hover-primary">
              Forgot password?
            </Link>
          </div>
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
          className="btn btn-primary w-100 py-2.5 mt-3 d-flex align-items-center justify-content-center gap-2"
          disabled={submitting}
        >
          {submitting ? (
            <Loader size="sm" text="" />
          ) : (
            <>
              <FaSignInAlt /> Sign In
            </>
          )}
        </button>
      </form>

      {/* Register Link */}
      <div className="text-center mt-4" style={{ fontSize: '0.875rem' }}>
        <span className="text-muted">New colleague? </span>
        <Link to="/register" className="text-primary fw-medium text-decoration-none hover-primary">
          Create an account
        </Link>
      </div>
    </div>
  );
};

export default Login;
