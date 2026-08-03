import React from 'react';
import Loader from './Loader';
import { FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';

export const DataTable = ({ 
  headers, 
  data, 
  loading, 
  onSort, 
  sortBy, 
  sortDesc, 
  emptyMessage = "No records found.",
  renderRow
}) => {

  const handleHeaderClick = (header) => {
    if (header.sortable && onSort) {
      onSort(header.key);
    }
  };

  const renderSortIcon = (header) => {
    if (!header.sortable) return null;
    if (sortBy !== header.key) return <FaSort className="text-muted ms-1" style={{ fontSize: '0.75rem' }} />;
    return sortDesc 
      ? <FaSortDown className="text-primary ms-1" style={{ fontSize: '0.75rem' }} /> 
      : <FaSortUp className="text-primary ms-1" style={{ fontSize: '0.75rem' }} />;
  };

  return (
    <div className="table-custom-wrapper">
      <div className="table-responsive">
        <table className="table table-custom align-middle">
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th 
                  key={i} 
                  onClick={() => handleHeaderClick(h)}
                  style={{ 
                    cursor: h.sortable ? 'pointer' : 'default',
                    whiteSpace: 'nowrap',
                    width: h.width || 'auto'
                  }}
                >
                  <div className="d-flex align-items-center">
                    {h.label}
                    {renderSortIcon(h)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={headers.length} className="text-center py-5">
                  <Loader size="md" text="Loading data records..." />
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="text-center text-muted py-5 font-display">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, index) => renderRow(row, index))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
