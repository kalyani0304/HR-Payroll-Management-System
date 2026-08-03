import React, { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

export const Modal = ({ 
  show, 
  title, 
  onClose, 
  children, 
  footer,
  size = 'md' // sm, md, lg, xl
}) => {
  
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && show) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [show, onClose]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  if (!show) return null;

  const sizeClass = 
    size === 'sm' ? 'modal-sm' :
    size === 'lg' ? 'modal-lg' :
    size === 'xl' ? 'modal-xl' :
    '';

  return (
    <div 
      className="modal show d-block" 
      tabIndex="-1" 
      role="dialog"
      style={{ 
        backgroundColor: 'rgba(15, 23, 42, 0.65)', 
        backdropFilter: 'blur(4px)',
        zIndex: 1050 
      }}
    >
      <div 
        className="modal-backdrop position-fixed top-0 start-0 w-100 h-100 border-0"
        style={{ zIndex: -1, backgroundColor: 'transparent' }}
        onClick={onClose}
      />
      <div className={`modal-dialog modal-dialog-centered ${sizeClass}`} role="document">
        <div 
          className="modal-content border-0 shadow-lg"
          style={{ borderRadius: 'var(--border-radius-lg)' }}
        >
          {/* Header */}
          <div className="modal-header px-4 py-3 align-items-center">
            <h5 className="modal-title font-display fw-bold m-0" style={{ fontSize: '1.1rem' }}>
              {title}
            </h5>
            <button 
              type="button" 
              className="btn btn-link text-secondary p-1 border-0 m-0" 
              onClick={onClose}
              aria-label="Close"
            >
              <FaTimes />
            </button>
          </div>
          
          {/* Body */}
          <div className="modal-body px-4 py-3">
            {children}
          </div>
          
          {/* Footer */}
          {footer && (
            <div className="modal-footer px-4 py-3 bg-light bg-opacity-10">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
