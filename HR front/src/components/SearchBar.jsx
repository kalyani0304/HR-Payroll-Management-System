import React from 'react';
import { FaSearch } from 'react-icons/fa';

export const SearchBar = ({ 
  value, 
  onChange, 
  placeholder = "Search records...", 
  children // To inject custom filters/buttons
}) => {
  return (
    <div className="card-custom p-3 mb-4">
      <div className="row g-3 align-items-center">
        {/* Search Input */}
        <div className="col-12 col-md-5 col-lg-4">
          <div className="input-group">
            <span className="input-group-text bg-transparent border-end-0 border-color text-muted">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control border-start-0 border-color"
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              style={{ paddingLeft: '0.25rem' }}
            />
          </div>
        </div>
        
        {/* Custom Filters Wrapper */}
        {children && (
          <div className="col-12 col-md-7 col-lg-8">
            <div className="d-flex flex-wrap gap-2 justify-content-md-end align-items-center">
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
