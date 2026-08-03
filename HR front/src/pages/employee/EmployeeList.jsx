import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import Breadcrumb from '../../components/Breadcrumb';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { employeeService } from '../../services/employee';

export const EmployeeList = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  
  // Sort states
  const [sortBy, setSortBy] = useState('id');
  const [sortDesc, setSortDesc] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Confirm delete states
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const canEdit = user?.role === 'Admin' || user?.role === 'HR';

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await employeeService.getAllEmployees({
        search,
        department: selectedDept,
        status: selectedStatus,
        sortBy,
        sortDesc
      });
      setEmployees(data);
      setCurrentPage(1); // Reset page on filter changes
    } catch (err) {
      showToast(err.message || "Failed to fetch employees list.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, selectedDept, selectedStatus, sortBy, sortDesc]);

  // Headers
  const tableHeaders = [
    { key: 'id', label: 'Emp ID', sortable: true, width: '10%' },
    { key: 'name', label: 'Name', sortable: true, width: '25%' },
    { key: 'email', label: 'Email', sortable: true, width: '20%' },
    { key: 'department', label: 'Department', sortable: true, width: '15%' },
    { key: 'role', label: 'Designation', sortable: true, width: '15%' },
    { key: 'status', label: 'Status', sortable: true, width: '10%' },
    { key: 'actions', label: 'Actions', sortable: false, width: '10%' }
  ];

  // Pagination calculation
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = employees.slice(indexOfFirstItem, indexOfLastItem);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDesc(!sortDesc);
    } else {
      setSortBy(key);
      setSortDesc(false);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await employeeService.deleteEmployee(deleteId);
      showToast("Employee deleted successfully.", "success");
      fetchEmployees();
    } catch (err) {
      showToast(err.message || "Failed to delete employee.", "error");
    } finally {
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  // Row Renderer
  const renderRow = (emp) => (
    <tr key={emp.id}>
      <td className="fw-semibold text-primary">#{emp.id}</td>
      <td>
        <div className="d-flex align-items-center gap-2">
          <div 
            className="rounded-circle bg-primary-subtle d-flex align-items-center justify-content-center text-primary fw-bold"
            style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}
          >
            {emp.name[0]}
          </div>
          <span className="fw-medium">{emp.name}</span>
        </div>
      </td>
      <td className="text-muted">{emp.email}</td>
      <td>{emp.department}</td>
      <td className="text-secondary">{emp.role}</td>
      <td>
        <span className={`badge-custom ${emp.status === 'Active' ? 'badge-present' : 'badge-absent'}`}>
          {emp.status}
        </span>
      </td>
      <td>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-primary btn-sm p-1 border-0" 
            onClick={() => navigate(`/employees/view/${emp.id}`)}
            title="View Details"
          >
            <FaEye />
          </button>
          
          {canEdit && (
            <>
              <button 
                className="btn btn-outline-secondary btn-sm p-1 border-0" 
                onClick={() => navigate(`/employees/edit/${emp.id}`)}
                title="Edit Employee"
              >
                <FaEdit />
              </button>
              <button 
                className="btn btn-outline-danger btn-sm p-1 border-0" 
                onClick={() => handleDeleteClick(emp.id)}
                title="Delete Employee"
              >
                <FaTrash />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Employees' }]} />

      {/* Header Title & Add Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Employee Directory</h2>
          <p className="text-muted m-0">Browse and manage team member records.</p>
        </div>
        {canEdit && (
          <button 
            className="btn btn-primary d-flex align-items-center gap-2 border-0 shadow-sm"
            onClick={() => navigate('/employees/add')}
          >
            <FaUserPlus /> Add Employee
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <SearchBar value={search} onChange={setSearch} placeholder="Search by name, ID, or designation...">
        {/* Department Filter */}
        <select 
          className="form-select border-color w-auto" 
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          style={{ fontSize: '0.875rem' }}
        >
          <option value="All">All Departments</option>
          <option value="Engineering">Engineering</option>
          <option value="Human Resources">HR</option>
          <option value="Marketing">Marketing</option>
          <option value="Finance">Finance</option>
        </select>
        
        {/* Status Filter */}
        <select 
          className="form-select border-color w-auto" 
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          style={{ fontSize: '0.875rem' }}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </SearchBar>

      {/* Data Table */}
      <DataTable
        headers={tableHeaders}
        data={currentItems}
        loading={loading}
        onSort={handleSort}
        sortBy={sortBy}
        sortDesc={sortDesc}
        emptyMessage="No employees found matching the filters."
        renderRow={renderRow}
      />

      {/* Pagination */}
      {!loading && (
        <Pagination
          currentPage={currentPage}
          totalItems={employees.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Confirmation Dialog for Delete */}
      <ConfirmationDialog
        show={showDeleteDialog}
        title="Confirm Termination"
        message="Are you sure you want to permanently delete this employee record? This action will remove their profile and database access."
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default EmployeeList;
