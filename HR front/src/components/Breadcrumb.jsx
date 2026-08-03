import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';

export const Breadcrumb = ({ items }) => {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="breadcrumb" className="mb-4">
      <ol className="breadcrumb align-items-center m-0" style={{ gap: '0.5rem' }}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <React.Fragment key={index}>
              {index > 0 && (
                <span className="text-muted d-flex align-items-center" style={{ fontSize: '0.7rem' }}>
                  <FaChevronRight />
                </span>
              )}
              <li 
                className={`breadcrumb-item m-0 d-flex align-items-center ${isLast ? 'active text-primary fw-semibold' : ''}`}
                aria-current={isLast ? 'page' : undefined}
                style={{ fontSize: '0.85rem' }}
              >
                {isLast ? (
                  <span className="font-display">{item.label}</span>
                ) : (
                  <NavLink 
                    to={item.path} 
                    className="text-decoration-none text-muted hover-primary font-display"
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>

      <style>{`
        .breadcrumb-item + .breadcrumb-item::before {
          content: none !important;
        }
        .hover-primary:hover {
          color: var(--primary-color) !important;
        }
      `}</style>
    </nav>
  );
};

export default Breadcrumb;
