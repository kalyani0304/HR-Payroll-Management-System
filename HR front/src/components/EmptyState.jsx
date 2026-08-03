import React from 'react';
import { FaInbox } from 'react-icons/fa';

export const EmptyState = ({ 
  title = "No Data Available", 
  description = "There are no records to display at the moment.", 
  icon = <FaInbox />, 
  action 
}) => {
  return (
    <div className="card-custom p-5 text-center d-flex flex-column align-items-center justify-content-center my-4">
      <div 
        className="rounded-circle d-flex align-items-center justify-content-center text-muted mb-3"
        style={{
          width: '72px',
          height: '72px',
          backgroundColor: 'var(--border-light)',
          fontSize: '2rem'
        }}
      >
        {icon}
      </div>
      <h4 className="font-display fw-bold mb-1" style={{ fontSize: '1.25rem' }}>
        {title}
      </h4>
      <p className="text-muted mb-4" style={{ maxWidth: '360px', fontSize: '0.9rem', lineHeight: '1.5' }}>
        {description}
      </p>
      {action && (
        <div>
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
