import React from 'react';

export const Loader = ({ size = 'md', overlay = false, text = 'Loading...' }) => {
  const spinnerClass = 
    size === 'sm' ? 'spinner-border spinner-border-sm' :
    size === 'lg' ? 'spinner-border spinner-border-lg' :
    'spinner-border';

  const loaderContent = (
    <div className="d-flex flex-column align-items-center justify-content-center text-center">
      <div 
        className={`${spinnerClass} text-primary`} 
        role="status"
        style={{ width: size === 'lg' ? '3.5rem' : size === 'md' ? '2.5rem' : undefined, 
                height: size === 'lg' ? '3.5rem' : size === 'md' ? '2.5rem' : undefined }}
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      {text && <div className="mt-3 text-secondary font-display" style={{ fontWeight: 500 }}>{text}</div>}
    </div>
  );

  if (overlay) {
    return (
      <div 
        className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" 
        style={{ 
          backgroundColor: 'rgba(15, 23, 42, 0.65)', 
          backdropFilter: 'blur(4px)',
          zIndex: 2000 
        }}
      >
        <div className="bg-card p-4 rounded-lg shadow-lg border border-color" style={{ minWidth: '150px' }}>
          {loaderContent}
        </div>
      </div>
    );
  }

  return loaderContent;
};

export default Loader;
