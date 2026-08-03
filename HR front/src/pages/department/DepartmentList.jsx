import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FaPlus, FaEdit, FaTrash, FaBuilding } from 'react-icons/fa';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import Breadcrumb from '../../components/Breadcrumb';
import useToast from '../../hooks/useToast';
import { departmentService } from '../../services/department';
import Loader from '../../components/Loader';

// Validation Schema
const departmentSchema = yup.object().shape({
  name: yup.string().required('Department Name is required.'),
  code: yup.string().min(2, 'Code must be at least 2 chars.').max(5, 'Max 5 chars.').required('Code is required.'),
  head: yup.string().required('Department Head name is required.')
});

export const DepartmentList = () => {
  const { showToast } = useToast();
  
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Confirm delete states
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(departmentSchema)
  });

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const data = await departmentService.getAllDepartments();
      setDepartments(data);
    } catch (err) {
      showToast(err.message || "Failed to fetch departments list.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    reset({ name: '', code: '', head: '' });
    setShowModal(true);
  };

  const openEditModal = (dept) => {
    setModalMode('edit');
    setEditingId(dept.id);
    reset({
      name: dept.name,
      code: dept.code,
      head: dept.head
    });
    setShowModal(true);
  };

  const handleFormSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (modalMode === 'add') {
        await departmentService.addDepartment(data);
        showToast("Department created successfully.", "success");
      } else {
        await departmentService.updateDepartment(editingId, data);
        showToast("Department updated successfully.", "success");
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      showToast(err.message || "Failed to save department details.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await departmentService.deleteDepartment(deleteId);
      showToast("Department deleted successfully.", "success");
      fetchDepartments();
    } catch (err) {
      showToast(err.message || "Failed to delete department.", "error");
    } finally {
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  // Headers
  const tableHeaders = [
    { key: 'code', label: 'Code', sortable: false, width: '15%' },
    { key: 'name', label: 'Department Name', sortable: false, width: '35%' },
    { key: 'head', label: 'Department Head', sortable: false, width: '25%' },
    { key: 'totalEmployees', label: 'Total Employees', sortable: false, width: '15%' },
    { key: 'actions', label: 'Actions', sortable: false, width: '10%' }
  ];

  // Row Renderer
  const renderRow = (dept) => (
    <tr key={dept.id}>
      <td className="fw-semibold text-primary">{dept.code}</td>
      <td className="fw-medium">{dept.name}</td>
      <td className="text-secondary">{dept.head}</td>
      <td>
        <span className="badge bg-secondary px-2.5 py-1.5 rounded-pill font-display">
          {dept.totalEmployees} Members
        </span>
      </td>
      <td>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-secondary btn-sm p-1 border-0" 
            onClick={() => openEditModal(dept)}
            title="Edit Department"
          >
            <FaEdit />
          </button>
          <button 
            className="btn btn-outline-danger btn-sm p-1 border-0" 
            onClick={() => handleDeleteClick(dept.id)}
            title="Delete Department"
          >
            <FaTrash />
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Departments' }]} />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Departments</h2>
          <p className="text-muted m-0">Create and manage functional business divisions.</p>
        </div>
        <button 
          className="btn btn-primary d-flex align-items-center gap-2 border-0 shadow-sm"
          onClick={openAddModal}
        >
          <FaPlus /> Add Department
        </button>
      </div>

      {/* Data Table */}
      <DataTable
        headers={tableHeaders}
        data={departments}
        loading={loading}
        emptyMessage="No departments configured yet."
        renderRow={renderRow}
      />

      {/* Modal for Add/Edit */}
      <Modal
        show={showModal}
        title={modalMode === 'add' ? 'Add Department' : 'Edit Department'}
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          {/* Code */}
          <div className="mb-3">
            <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Department Code</label>
            <input
              type="text"
              className={`form-control border-color text-uppercase ${errors.code ? 'is-invalid' : ''}`}
              placeholder="Ex. HR, ENG, MKT"
              {...register('code')}
              disabled={submitting}
            />
            {errors.code && <div className="invalid-feedback">{errors.code.message}</div>}
          </div>

          {/* Name */}
          <div className="mb-3">
            <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Department Name</label>
            <input
              type="text"
              className={`form-control border-color ${errors.name ? 'is-invalid' : ''}`}
              placeholder="Ex. Human Resources"
              {...register('name')}
              disabled={submitting}
            />
            {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
          </div>

          {/* Head */}
          <div className="mb-4">
            <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Department Head / Manager</label>
            <input
              type="text"
              className={`form-control border-color ${errors.head ? 'is-invalid' : ''}`}
              placeholder="Ex. Jane Doe"
              {...register('head')}
              disabled={submitting}
            />
            {errors.head && <div className="invalid-feedback">{errors.head.message}</div>}
          </div>

          {/* Action Buttons */}
          <div className="d-flex justify-content-end gap-2 border-top pt-3">
            <button
              type="button"
              className="btn btn-secondary border-0"
              onClick={() => setShowModal(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary border-0 d-flex align-items-center gap-2"
              disabled={submitting}
            >
              {submitting ? <Loader size="sm" text="" /> : <>Save Division</>}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Dialog for Delete */}
      <ConfirmationDialog
        show={showDeleteDialog}
        title="Delete Department"
        message="Are you sure you want to delete this department? This operation will fail if there are active staff members linked to this division."
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default DepartmentList;
