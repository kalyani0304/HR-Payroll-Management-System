import React from 'react';

export const Pagination = ({ 
  currentPage, 
  totalItems, 
  itemsPerPage, 
  onPageChange 
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav className="d-flex justify-content-between align-items-center mt-4">
      {/* Summary info */}
      <div className="text-muted" style={{ fontSize: '0.85rem' }}>
        Showing <span className="fw-semibold">{Math.min(totalItems, (currentPage - 1) * itemsPerPage + 1)}</span> to{' '}
        <span className="fw-semibold">{Math.min(totalItems, currentPage * itemsPerPage)}</span> of{' '}
        <span className="fw-semibold">{totalItems}</span> entries
      </div>

      {/* Pages nodes */}
      <ul className="pagination pagination-sm m-0" style={{ gap: '0.25rem' }}>
        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
          <button 
            className="page-link px-3 py-2 border-color" 
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            style={{ borderRadius: 'var(--border-radius-sm)' }}
          >
            Previous
          </button>
        </li>
        {pages.map((p) => (
          <li key={p} className={`page-item ${currentPage === p ? 'active' : ''}`}>
            <button 
              className="page-link px-3 py-2 border-color" 
              onClick={() => onPageChange(p)}
              style={{ borderRadius: 'var(--border-radius-sm)' }}
            >
              {p}
            </button>
          </li>
        ))}
        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
          <button 
            className="page-link px-3 py-2 border-color" 
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={{ borderRadius: 'var(--border-radius-sm)' }}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
