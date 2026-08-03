import React from 'react';
import Modal from './Modal';
import { FaExclamationTriangle } from 'react-icons/fa';

export const ConfirmationDialog = ({
  show,
  title = "Confirm Action",
  message = "Are you sure you want to proceed with this action?",
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger" // danger, warning, info
}) => {
  
  const confirmBtnColor = 
    type === 'danger' ? 'btn-danger' : 
    type === 'warning' ? 'btn-warning text-white' : 
    'btn-primary';

  const iconColor = 
    type === 'danger' ? 'var(--danger-color)' : 
    type === 'warning' ? 'var(--warning-color)' : 
    'var(--primary-color)';

  const footerActions = (
    <div className="d-flex justify-content-end gap-2 w-100">
      <button 
        type="button" 
        className="btn btn-secondary border-0 px-4" 
        onClick={onCancel}
      >
        {cancelText}
      </button>
      <button 
        type="button" 
        className={`btn ${confirmBtnColor} px-4 border-0`} 
        onClick={onConfirm}
      >
        {confirmText}
      </button>
    </div>
  );

  return (
    <Modal
      show={show}
      title={title}
      onClose={onCancel}
      footer={footerActions}
      size="sm"
    >
      <div className="d-flex align-items-start gap-3">
        <div 
          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: '40px',
            height: '40px',
            backgroundColor: 
              type === 'danger' ? 'rgba(244, 63, 94, 0.1)' : 
              type === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 
              'rgba(79, 70, 229, 0.1)',
            color: iconColor,
            fontSize: '1.2rem'
          }}
        >
          <FaExclamationTriangle />
        </div>
        <div>
          <p className="m-0 text-secondary" style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
            {message}
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
