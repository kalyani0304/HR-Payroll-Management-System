import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaExclamationCircle, FaArrowLeft, FaHome } from 'react-icons/fa';

export const ErrorPage = ({ code: propCode, message: propMessage }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Get error info from search params if not passed as props
  const code = propCode || searchParams.get('code') || '404';
  
  let title = "Page Not Found";
  let description = "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.";
  
  if (code === '403') {
    title = "Access Denied";
    description = "You do not have permission to view this resource. Role-based security prevents access to this module.";
  } else if (code === '500') {
    title = "Internal Server Error";
    description = "Something went wrong on our end. Please try again later or contact the administrator.";
  }

  const message = propMessage || description;

  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center p-4 min-vh-100 bg-body">
      <div 
        className="text-danger mb-4 animated-fade-in" 
        style={{ fontSize: '5rem', opacity: 0.8 }}
      >
        <FaExclamationCircle />
      </div>
      <h1 className="font-display fw-bold display-4 mb-2">{code}</h1>
      <h2 className="font-display fw-bold h3 text-secondary mb-3">{title}</h2>
      <p className="text-muted mb-4" style={{ maxWidth: '480px', fontSize: '0.95rem', lineHeight: '1.6' }}>
        {message}
      </p>
      <div className="d-flex gap-3">
        <button 
          className="btn btn-secondary px-4 border-0 d-flex align-items-center gap-2"
          onClick={() => navigate(-1)}
        >
          <FaArrowLeft /> Go Back
        </button>
        <button 
          className="btn btn-primary px-4 border-0 d-flex align-items-center gap-2"
          onClick={() => navigate('/')}
        >
          <FaHome /> Go to Home
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;
