import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaSun, FaMoon, FaBell, FaSignOutAlt, FaUser, FaLock } from 'react-icons/fa';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import useToast from '../hooks/useToast';

export const Navbar = ({ sidebarCollapsed, setSidebarCollapsed }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  // Mock notifications
  const notifications = [
    { id: 1, text: "Leave request approved by HR.", time: "1 hr ago" },
    { id: 2, text: "New attendance policy update.", time: "4 hrs ago" },
    { id: 3, text: "July Salary slip is now available.", time: "1 day ago" }
  ];

  const handleLogout = () => {
    logout();
    showToast("Logged out successfully.", "success");
    navigate('/login');
  };

  return (
    <header 
      className="d-flex align-items-center justify-content-between px-4 border-bottom shadow-sm"
      style={{
        height: 'var(--navbar-height)',
        backgroundColor: 'var(--bg-navbar)',
        borderColor: 'var(--border-color)',
        transition: 'background-color var(--transition-base), border-color var(--transition-base)',
        position: 'sticky',
        top: 0,
        zIndex: 90
      }}
    >
      {/* Left section: Toggle Sidebar and Search */}
      <div className="d-flex align-items-center gap-3">
        <button 
          className="btn btn-link text-secondary p-1 border-0" 
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label="Toggle Sidebar"
          style={{ fontSize: '1.25rem' }}
        >
          <FaBars />
        </button>
        <span className="font-display h5 mb-0 d-none d-sm-block" style={{ fontWeight: 600 }}>
          Welcome back, {user?.name || 'Guest'}
        </span>
      </div>

      {/* Right section: Actions & Profile */}
      <div className="d-flex align-items-center gap-3">
        {/* Theme Toggle */}
        <button 
          className="btn btn-link text-secondary p-1 border-0" 
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          style={{ fontSize: '1.15rem' }}
        >
          {theme === 'dark' ? <FaSun className="text-warning" /> : <FaMoon />}
        </button>

        {/* Notifications Dropdown */}
        <div className="position-relative">
          <button 
            className="btn btn-link text-secondary p-1 border-0 position-relative" 
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
            style={{ fontSize: '1.15rem' }}
          >
            <FaBell />
            <span 
              className="position-absolute top-0 start-100 translate-middle badge rounded-circle bg-danger"
              style={{ width: '8px', height: '8px', padding: 0 }}
            />
          </button>

          {showNotifications && (
            <>
              <div 
                className="position-fixed top-0 start-0 w-100 h-100" 
                style={{ zIndex: 998 }}
                onClick={() => setShowNotifications(false)}
              />
              <div 
                className="position-absolute end-0 mt-2 bg-card border rounded shadow-lg p-2 animated-fade-in"
                style={{ width: '280px', zIndex: 999, borderColor: 'var(--border-color)' }}
              >
                <div className="d-flex justify-content-between align-items-center px-2 py-1 border-bottom border-color mb-2">
                  <span className="font-display fw-bold" style={{ fontSize: '0.875rem' }}>Notifications</span>
                  <button className="btn btn-link p-0 text-primary border-0 text-decoration-none" style={{ fontSize: '0.75rem' }} onClick={() => setShowNotifications(false)}>Clear</button>
                </div>
                <div className="d-flex flex-column gap-2">
                  {notifications.map(n => (
                    <div key={n.id} className="px-2 py-1 hover-bg-opacity rounded" style={{ fontSize: '0.8rem', cursor: 'pointer' }}>
                      <div className="text-primary-color" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{n.text}</div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>{n.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="dropdown">
          <button 
            className="btn btn-link text-decoration-none text-secondary d-flex align-items-center gap-2 p-1 border-0 dropdown-toggle" 
            type="button" 
            id="userDropdown" 
            data-bs-toggle="dropdown" 
            aria-expanded="false"
          >
            <div 
              className="rounded-circle bg-primary-subtle border border-primary d-flex align-items-center justify-content-center fw-bold text-primary text-uppercase"
              style={{ width: '36px', height: '36px', fontSize: '0.9rem' }}
            >
              {user?.name ? user.name[0] : 'U'}
            </div>
            <span className="d-none d-md-inline" style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
              {user?.name || 'Profile'}
            </span>
          </button>
          
          <ul 
            className="dropdown-menu dropdown-menu-end shadow-md border-color bg-card mt-2" 
            aria-labelledby="userDropdown"
            style={{ minWidth: '200px' }}
          >
            <li className="px-3 py-2 border-bottom border-color">
              <div className="fw-bold" style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>{user?.name}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{user?.role}</div>
            </li>
            <li>
              <NavLink className="dropdown-item py-2 d-flex align-items-center gap-2" to="/profile" style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                <FaUser className="text-muted" /> View Profile
              </NavLink>
            </li>
            <li>
              <NavLink className="dropdown-item py-2 d-flex align-items-center gap-2" to="/settings" style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                <FaLock className="text-muted" /> Settings
              </NavLink>
            </li>
            <li><hr className="dropdown-divider border-color" /></li>
            <li>
              <button 
                className="dropdown-item py-2 text-danger d-flex align-items-center gap-2 border-0 bg-transparent" 
                onClick={handleLogout}
                style={{ fontSize: '0.875rem' }}
              >
                <FaSignOutAlt /> Sign Out
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
