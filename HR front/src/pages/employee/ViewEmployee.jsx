import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaUser, FaPhoneAlt, FaEnvelope, FaBuilding, FaBriefcase, FaCalendarAlt, FaMoneyBillWave, FaArrowLeft, FaMapMarkerAlt } from 'react-icons/fa';
import useToast from '../../hooks/useToast';
import { employeeService } from '../../services/employee';
import { formatCurrency, formatDate } from '../../utils/formatters';
import Breadcrumb from '../../components/Breadcrumb';
import Loader from '../../components/Loader';

export const ViewEmployee = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployee = async () => {
      setLoading(true);
      try {
        const emp = await employeeService.getEmployeeById(id);
        setEmployee(emp);
      } catch (err) {
        showToast(err.message || "Failed to load employee details.", "error");
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Loader size="lg" text="Loading employee profile..." />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb 
        items={[
          { label: 'Dashboard', path: '/' },
          { label: 'Employees', path: '/employees' },
          { label: employee.name }
        ]} 
      />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Employee Profile</h2>
          <p className="text-muted m-0">Detailed view of employment records.</p>
        </div>
        <button 
          className="btn btn-secondary border-0 d-flex align-items-center gap-2"
          onClick={() => navigate('/employees')}
        >
          <FaArrowLeft /> Back to List
        </button>
      </div>

      <div className="row g-4 max-width-container">
        {/* Left Side: Avatar and Card info */}
        <div className="col-12 col-md-4">
          <div className="card-custom p-4 text-center">
            <div 
              className="rounded-circle bg-primary-subtle border border-primary d-inline-flex align-items-center justify-content-center text-primary fw-bold mb-3"
              style={{ width: '96px', height: '96px', fontSize: '2.5rem' }}
            >
              {employee.name[0]}
            </div>
            <h3 className="font-display fw-bold h4 mb-1">{employee.name}</h3>
            <p className="text-primary-color fw-medium mb-2" style={{ color: 'var(--primary-color)', fontSize: '0.9rem' }}>{employee.role}</p>
            <span className={`badge-custom ${employee.status === 'Active' ? 'badge-present' : 'badge-absent'}`}>
              {employee.status}
            </span>
            <hr className="my-3 border-color" />
            <div className="text-start" style={{ fontSize: '0.85rem' }}>
              <div className="d-flex align-items-center gap-2 text-muted mb-2">
                <FaEnvelope className="flex-shrink-0" />
                <span className="text-truncate">{employee.email}</span>
              </div>
              <div className="d-flex align-items-center gap-2 text-muted mb-2">
                <FaPhoneAlt className="flex-shrink-0" />
                <span>{employee.phone}</span>
              </div>
              <div className="d-flex align-items-center gap-2 text-muted">
                <FaMapMarkerAlt className="flex-shrink-0" />
                <span>{employee.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Tabular/Structured Details */}
        <div className="col-12 col-md-8">
          {/* Card 1: Job details */}
          <div className="card-custom p-4 mb-4">
            <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
              <FaBriefcase className="text-primary" /> Employment Data
            </h4>
            <div className="row g-3">
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Employee ID</span>
                <span className="fw-semibold text-primary">#{employee.id}</span>
              </div>
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Department</span>
                <span className="fw-medium">{employee.department}</span>
              </div>
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Joined Date</span>
                <span className="fw-medium">{formatDate(employee.dateOfJoining)}</span>
              </div>
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Gender</span>
                <span className="fw-medium">{employee.gender}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Salary details */}
          <div className="card-custom p-4">
            <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
              <FaMoneyBillWave className="text-success" /> Compensation Rate
            </h4>
            <div className="row g-3">
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Base Salary (Monthly)</span>
                <span className="fw-bold" style={{ fontSize: '1.1rem' }}>{formatCurrency(employee.salary)}</span>
              </div>
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Annual Package (LPA)</span>
                <span className="fw-semibold">{(employee.salary * 12 / 100000).toFixed(2)} LPA</span>
              </div>
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block font-display" style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Provident Fund (5% Est.)</span>
                <span className="fw-medium text-danger">-{formatCurrency(employee.salary * 0.05)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .max-width-container {
          max-width: 900px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default ViewEmployee;
