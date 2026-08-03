import React from 'react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer 
      className="d-flex align-items-center justify-content-between px-4 border-top text-muted"
      style={{
        height: 'var(--footer-height)',
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
        fontSize: '0.85rem',
        transition: 'background-color var(--transition-base), border-color var(--transition-base)'
      }}
    >
      <div>
        <span>&copy; {currentYear} </span>
        <span className="font-display fw-bold" style={{ color: 'var(--text-secondary)' }}>PeopleSync Technologies</span>
        <span>. All rights reserved.</span>
      </div>
      <div className="d-none d-sm-flex gap-3">
        <a href="#privacy" className="text-decoration-none text-muted hover-primary">Privacy Policy</a>
        <a href="#terms" className="text-decoration-none text-muted hover-primary">Terms of Service</a>
      </div>
      
      <style>{`
        .hover-primary:hover {
          color: var(--primary-color) !important;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
