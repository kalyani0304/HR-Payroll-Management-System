import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaThLarge, FaUsers, FaBuilding, FaRegClock, 
  FaRegCalendarAlt, FaFileInvoiceDollar, FaChartBar, 
  FaUserCircle, FaCog 
} from 'react-icons/fa';
import useAuth from '../hooks/useAuth';

export const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user } = useAuth();
  const role = user?.role || 'Employee';

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: <FaThLarge />, roles: ['Admin', 'HR', 'Employee'] },
    { path: '/employees', label: 'Employees', icon: <FaUsers />, roles: ['Admin', 'HR', 'Employee'] },
    { path: '/departments', label: 'Departments', icon: <FaBuilding />, roles: ['Admin', 'HR'] },
    { path: '/attendance', label: 'Attendance', icon: <FaRegClock />, roles: ['Admin', 'HR', 'Employee'] },
    { path: '/leaves', label: 'Leaves', icon: <FaRegCalendarAlt />, roles: ['Admin', 'HR', 'Employee'] },
    { path: '/payroll', label: 'Payroll', icon: <FaFileInvoiceDollar />, roles: ['Admin', 'HR', 'Employee'] },
    { path: '/reports', label: 'Reports', icon: <FaChartBar />, roles: ['Admin', 'HR'] },
    { path: '/profile', label: 'Profile', icon: <FaUserCircle />, roles: ['Admin', 'HR', 'Employee'] },
    { path: '/settings', label: 'Settings', icon: <FaCog />, roles: ['Admin', 'HR', 'Employee'] },
  ];

  // Filter menu based on user role
  const visibleMenuItems = menuItems.filter(item => item.roles.includes(role));

  return (
    <aside 
      className="d-flex flex-column text-white shadow-lg"
      style={{
        width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        backgroundColor: 'var(--bg-sidebar)',
        minHeight: '100vh',
        transition: 'width var(--transition-base)',
        zIndex: 100,
        position: 'fixed',
        left: 0,
        top: 0
      }}
    >
      {/* Brand Header */}
      <div 
        className="d-flex align-items-center justify-content-center border-bottom border-secondary border-opacity-25"
        style={{ height: 'var(--navbar-height)' }}
      >
        <NavLink to="/" className="text-decoration-none text-white d-flex align-items-center gap-2">
          <div 
            className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white" 
            style={{ width: '40px', height: '40px', fontWeight: 'bold', fontSize: '1.25rem' }}
          >
            PS
          </div>
          {!collapsed && (
            <span 
              className="font-display h4 mb-0" 
              style={{ fontWeight: 700, letterSpacing: '-0.5px', background: 'linear-gradient(45deg, #a5b4fc, #e0e7ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              PeopleSync
            </span>
          )}
        </NavLink>
      </div>

      {/* Menu Links */}
      <nav className="flex-grow-1 py-3 px-2 overflow-y-auto">
        <ul className="nav nav-pills flex-column gap-1 list-unstyled m-0">
          {visibleMenuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => 
                  `nav-link d-flex align-items-center text-white rounded-md py-3 px-3 transition-base ${
                    isActive ? 'bg-primary text-white' : 'hover-bg-opacity'
                  }`
                }
                style={{
                  borderRadius: 'var(--border-radius-md)',
                  whiteSpace: 'nowrap'
                }}
              >
                <span className="fs-5 d-flex align-items-center justify-content-center" style={{ width: collapsed ? '100%' : 'auto' }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="ms-3 font-display" style={{ fontSize: '0.925rem', fontWeight: 500 }}>
                    {item.label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Section (Collapsed Footer) */}
      <div 
        className="p-3 border-top border-secondary border-opacity-25 text-center"
        style={{ fontSize: '0.75rem', opacity: 0.7 }}
      >
        {!collapsed ? (
          <div>
            <div style={{ fontWeight: 600 }}>{user?.name || 'User'}</div>
            <div className="text-muted" style={{ fontSize: '0.675rem' }}>{role}</div>
          </div>
        ) : (
          <div style={{ fontWeight: 600 }}>{role[0]}</div>
        )}
      </div>

      {/* Custom hover class injector for sidebar */}
      <style>{`
        .hover-bg-opacity:hover {
          background-color: rgba(255, 255, 255, 0.08) !important;
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
