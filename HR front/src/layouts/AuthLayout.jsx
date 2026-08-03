import React from 'react';
import { Outlet } from 'react-router-dom';
import useTheme from '../hooks/useTheme';
import { FaSun, FaMoon } from 'react-icons/fa';

export const AuthLayout = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div 
      className="d-flex min-vh-100 align-items-center justify-content-center p-3"
      style={{
        background: theme === 'dark' 
          ? 'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.15) 0%, rgba(15, 23, 42, 1) 90.2%)'
          : 'radial-gradient(circle at 10% 20%, rgba(79, 70, 229, 0.05) 0%, rgba(248, 250, 252, 1) 90.2%)',
        position: 'relative'
      }}
    >
      {/* Floating Theme Button */}
      <button 
        className="btn btn-link text-secondary position-absolute top-0 end-0 m-4 p-2 border-0" 
        onClick={toggleTheme}
        aria-label="Toggle Theme"
        style={{ fontSize: '1.25rem', zIndex: 10 }}
      >
        {theme === 'dark' ? <FaSun className="text-warning" /> : <FaMoon />}
      </button>

      {/* Auth Card Container */}
      <div 
        className="w-100" 
        style={{ maxWidth: '440px', animation: 'fadeIn var(--transition-base)' }}
      >
        {/* Brand Logo Header */}
        <div className="text-center mb-4">
          <div 
            className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center text-white mb-2 shadow" 
            style={{ width: '56px', height: '56px', fontWeight: 'bold', fontSize: '1.75rem' }}
          >
            PS
          </div>
          <h2 className="font-display fw-bold mb-1">PeopleSync</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>HR & Payroll Management Portal</p>
        </div>

        {/* Content Outlet */}
        <div 
          className="card border-0 shadow-lg p-4 bg-card"
          style={{ 
            borderRadius: 'var(--border-radius-lg)',
            border: '1px solid var(--border-color) !important'
          }}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
