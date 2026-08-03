import React from 'react';

export const Card = ({ title, value, icon, color = 'primary', trend, description, onClick }) => {
  const borderLeftColor = 
    color === 'primary' ? 'var(--primary-color)' :
    color === 'success' ? 'var(--success-color)' :
    color === 'danger' ? 'var(--danger-color)' :
    color === 'warning' ? 'var(--warning-color)' :
    color === 'info' ? 'var(--info-color)' :
    'var(--secondary-color)';

  const textTrendClass = 
    trend && trend.startsWith('+') ? 'text-success' : 
    trend && trend.startsWith('-') ? 'text-danger' : 
    'text-muted';

  return (
    <div 
      className="card-custom p-4 d-flex align-items-center justify-content-between h-100"
      style={{
        borderLeft: `4px solid ${borderLeftColor}`,
        cursor: onClick ? 'pointer' : 'default'
      }}
      onClick={onClick}
    >
      <div className="flex-grow-1">
        <span className="text-muted text-uppercase fw-bold font-display" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          {title}
        </span>
        <h2 className="my-1 font-display fw-bold" style={{ fontSize: '1.875rem' }}>
          {value}
        </h2>
        <div className="d-flex align-items-center gap-1 mt-1" style={{ fontSize: '0.8rem' }}>
          {trend && <span className={`${textTrendClass} fw-bold`}>{trend}</span>}
          {description && <span className="text-muted">{description}</span>}
        </div>
      </div>
      
      <div 
        className="rounded-circle d-flex align-items-center justify-content-center"
        style={{
          width: '52px',
          height: '52px',
          backgroundColor: 
            color === 'primary' ? 'rgba(79, 70, 229, 0.1)' :
            color === 'success' ? 'rgba(16, 185, 129, 0.1)' :
            color === 'danger' ? 'rgba(244, 63, 94, 0.1)' :
            color === 'warning' ? 'rgba(245, 158, 11, 0.1)' :
            'rgba(6, 182, 212, 0.1)',
          color: borderLeftColor,
          fontSize: '1.5rem'
        }}
      >
        {icon}
      </div>
    </div>
  );
};

export default Card;
