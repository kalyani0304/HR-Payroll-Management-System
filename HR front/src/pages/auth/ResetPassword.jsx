import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import useToast from '../../hooks/useToast';
import { authService } from '../../services/auth';
import { FaLock, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import Loader from '../../components/Loader';

// Validation Schema
const resetSchema = yup.object().shape({
  password: yup.string().min(6, 'Password must be at least 6 characters.').required('Password is required.'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Passwords must match.')
    .required('Confirm password is required.')
});

export const ResetPassword = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const token = searchParams.get('token') || '';

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(resetSchema)
  });

  const onSubmit = async (data) => {
    if (!token) {
      showToast("Invalid reset token.", "error");
      return;
    }
    setSubmitting(true);
    try {
      await authService.resetPassword(token, data.password);
      setSuccess(true);
      showToast("Password reset successful!", "success");
    } catch (err) {
      showToast(err.message || "Failed to reset password.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold text-center mb-2">Reset Password</h3>
      <p className="text-muted text-center mb-4" style={{ fontSize: '0.85rem' }}>
        Create a new secure password for your PeopleSync account.
      </p>

      {!token && (
        <div className="alert alert-danger p-3 rounded mb-4" style={{ fontSize: '0.85rem' }}>
          No active reset token found. Please check your email link or request a new reset.
        </div>
      )}

      {success ? (
        <div className="text-center py-2">
          <div className="text-success mb-3" style={{ fontSize: '2.5rem' }}>
            <FaCheckCircle />
          </div>
          <div className="alert alert-success p-3 rounded mb-4" style={{ fontSize: '0.85rem' }}>
            Your password has been successfully configured. You can now login.
          </div>
          <Link to="/login" className="btn btn-primary w-100 py-2">
            Proceed to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Password */}
          <div className="mb-3">
            <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>New Password</label>
            <div className="input-group">
              <span className="input-group-text border-end-0 border-color bg-transparent text-muted">
                <FaLock />
              </span>
              <input
                type="password"
                className={`form-control border-start-0 border-color ${errors.password ? 'is-invalid' : ''}`}
                placeholder="••••••••"
                {...register('password')}
                disabled={submitting || !token}
              />
              {errors.password && (
                <div className="invalid-feedback">{errors.password.message}</div>
              )}
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-4">
            <label className="form-label font-display fw-medium" style={{ fontSize: '0.875rem' }}>Confirm Password</label>
            <div className="input-group">
              <span className="input-group-text border-end-0 border-color bg-transparent text-muted">
                <FaLock />
              </span>
              <input
                type="password"
                className={`form-control border-start-0 border-color ${errors.confirmPassword ? 'is-invalid' : ''}`}
                placeholder="••••••••"
                {...register('confirmPassword')}
                disabled={submitting || !token}
              />
              {errors.confirmPassword && (
                <div className="invalid-feedback">{errors.confirmPassword.message}</div>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary w-100 py-2.5 d-flex align-items-center justify-content-center gap-2"
            disabled={submitting || !token}
          >
            {submitting ? (
              <Loader size="sm" text="" />
            ) : (
              <>
                Reset Password
              </>
            )}
          </button>
        </form>
      )}

      {/* Return Link */}
      <div className="text-center mt-4">
        <Link to="/login" className="text-decoration-none text-muted hover-primary d-inline-flex align-items-center gap-2" style={{ fontSize: '0.85rem' }}>
          <FaArrowLeft /> Back to login
        </Link>
      </div>
    </div>
  );
};

export default ResetPassword;
