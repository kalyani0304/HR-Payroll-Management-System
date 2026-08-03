import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Handle responsive design for sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 992) {
        setCollapsed(true);
        setIsMobile(true);
      } else {
        setCollapsed(false);
        setIsMobile(false);
      }
    };

    handleResize(); // run on load
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="d-flex min-vh-100 bg-body">
      {/* Sidebar Navigation */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main Content Area */}
      <div 
        className="d-flex flex-column flex-grow-1"
        style={{
          marginLeft: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
          transition: 'margin-left var(--transition-base)',
          minWidth: 0 // Prevents grid overflow issues
        }}
      >
        {/* Header Bar */}
        <Navbar sidebarCollapsed={collapsed} setSidebarCollapsed={setCollapsed} />

        {/* Dynamic Route Content */}
        <main className="flex-grow-1 p-4 animated-fade-in" style={{ minHeight: 'calc(100vh - var(--navbar-height) - var(--footer-height))' }}>
          <div className="container-fluid p-0">
            <Outlet />
          </div>
        </main>

        {/* Footer Bar */}
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
