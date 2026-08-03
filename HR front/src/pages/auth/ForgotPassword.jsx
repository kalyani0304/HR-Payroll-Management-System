import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import useToast from '../../hooks/useToast';
import { authService } from '../../services/auth';
import { FaEnvelope, FaPaperPlane, FaArrowLeft } from 'react-icons/fa';
import Loader from '../../components/Loader';

// Validation Schema
const forgotSchema = yup.object().shape({
  email: yup.string().email('Please enter a valid email.').required('Email is required.')
});

export const ForgotPassword = () => {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(forgotSchema)
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await authService.forgotPassword(data.email);
      setSuccess(true);
      showToast("Reset instructions sent to your email.", "success");
    } catch (err) {
      showToast(err.message || "Failed to process request.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold text-center mb-2">Forgot Password</h3>
      <p className="text-muted text-center mb-4" style={{ fontSize: '0.85rem' }}>
        Enter your work email address and we'll send you instructions to reset your password.
      </p>

      {success ? (
        <div className="text-center py-2">
          <div className="alert alert-success p-3 rounded mb-4" style={{ fontSize: '0.85rem' }}>
            A password reset email has been sent. Follow the link inside the email to configure your credentials.
          </div>
          {/* For Demo purposes, direct reset link */}
          <div className="card border-color p-3 mb-4 text-start bg-light bg-opacity-10">
            <span className="fw-bold mb-1 text-secondary" style={{ fontSize: '0.8rem' }}>Demo Helper:</span>
            <p className="m-0 text-muted" style={{ fontSize: '0.75rem' }}>
              Because there is no actual SMTP server, use this mock redirect link directly to simulate clicking the email link:
            </p>
            <Link to="/reset-password?token=mock-token-3" className="btn btn-outline-primary btn-sm w-100 mt-2 py-1">
              Simulate Reset Link Click
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Email */}
          <div className="mb-4">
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
                <FaPaperPlane /> Send Reset Link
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

export default ForgotPassword;
