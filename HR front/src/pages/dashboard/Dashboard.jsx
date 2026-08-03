import React, { useState, useEffect } from 'react';
import Card from '../../components/Card';
import { 
  FaUsers, FaUserCheck, FaUserTimes, FaCalendarTimes, 
  FaMoneyBillWave, FaBuilding, FaRegListAlt 
} from 'react-icons/fa';
import { Bar, Doughnut } from 'react-chartjs-2';
import 'chart.js/auto';
import { db } from '../../utils/mockData';
import { formatCurrency } from '../../utils/formatters';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentEmployees: 0,
    absentEmployees: 0,
    leaveEmployees: 0,
    monthlyExpense: 0,
    departmentCount: 0
  });

  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    // Fetch and compute stats
    const employees = db.getEmployees();
    const activeEmployees = employees.filter(e => e.status === 'Active');
    const departments = db.getDepartments();
    const activities = db.getActivities();
    
    // Today's date (August 3, 2026 is today in mock records)
    const todayStr = "2026-08-03";
    const attendance = db.getAttendance().filter(a => a.date === todayStr);

    const present = attendance.filter(a => a.status === 'Present').length;
    const leave = attendance.filter(a => a.status === 'Leave').length;
    
    // Absent count (Active employees who did not check in and are not on leave today)
    const checkedInOrLeaveIds = attendance.map(a => a.employeeId);
    const absent = activeEmployees.filter(emp => !checkedInOrLeaveIds.includes(emp.id)).length;

    // Monthly Salary Expense (sum of active employees salary)
    const salaryExpense = activeEmployees.reduce((sum, emp) => sum + emp.salary, 0);

    setStats({
      totalEmployees: employees.length,
      presentEmployees: present,
      absentEmployees: absent,
      leaveEmployees: leave,
      monthlyExpense: salaryExpense,
      departmentCount: departments.length
    });

    setRecentActivities(activities.slice(0, 5));
  }, []);

  // Chart data 1: Salary Expense by Department
  const employees = db.getEmployees();
  const departments = db.getDepartments();
  const deptSalaryData = departments.map(dept => {
    const deptEmployees = employees.filter(e => e.department === dept.name && e.status === 'Active');
    return deptEmployees.reduce((sum, e) => sum + e.salary, 0);
  });

  const barChartData = {
    labels: departments.map(d => d.name),
    datasets: [
      {
        label: 'Salary Expense (₹)',
        data: deptSalaryData,
        backgroundColor: 'rgba(79, 70, 229, 0.75)',
        borderColor: 'rgb(79, 70, 229)',
        borderWidth: 1,
        borderRadius: 4
      }
    ]
  };

  // Chart data 2: Today's Attendance breakdown
  const doughnutChartData = {
    labels: ['Present', 'Absent', 'On Leave'],
    datasets: [
      {
        data: [stats.presentEmployees, stats.absentEmployees, stats.leaveEmployees],
        backgroundColor: [
          '#10b981', // emerald
          '#f43f5e', // rose
          '#f59e0b'  // amber
        ],
        hoverOffset: 4,
        borderWidth: 0
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          font: { family: 'Inter', size: 11 }
        }
      }
    }
  };

  return (
    <div>
      {/* Title */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">HR & Payroll Dashboard</h2>
          <p className="text-muted m-0">Real-time organizational insights and overview.</p>
        </div>
        <div className="text-end bg-card py-2 px-3 rounded shadow-sm border border-color d-none d-sm-block">
          <span className="text-muted font-display text-uppercase" style={{ fontSize: '0.675rem', fontWeight: 700 }}>Today is</span>
          <div className="fw-bold font-display" style={{ fontSize: '0.9rem' }}>August 3, 2026</div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-4 col-xl-2">
          <Card 
            title="Total Staff" 
            value={stats.totalEmployees} 
            icon={<FaUsers />} 
            color="primary"
            trend="+2%"
            description="vs last month"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-4 col-xl-2">
          <Card 
            title="Present Today" 
            value={stats.presentEmployees} 
            icon={<FaUserCheck />} 
            color="success"
            trend="82%"
            description="attendance rate"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-4 col-xl-2">
          <Card 
            title="Absent Today" 
            value={stats.absentEmployees} 
            icon={<FaUserTimes />} 
            color="danger"
            trend="-3%"
            description="vs yesterday"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-4 col-xl-2">
          <Card 
            title="On Leave" 
            value={stats.leaveEmployees} 
            icon={<FaCalendarTimes />} 
            color="warning"
            description="active today"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-4 col-xl-2">
          <Card 
            title="Departments" 
            value={stats.departmentCount} 
            icon={<FaBuilding />} 
            color="info"
            description="active business units"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-4 col-xl-2">
          <Card 
            title="Salary Budget" 
            value={formatCurrency(stats.monthlyExpense)} 
            icon={<FaMoneyBillWave />} 
            color="primary"
            description="monthly run-rate"
          />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="row g-4 mb-4">
        {/* Salary expenses chart */}
        <div className="col-12 col-lg-8">
          <div className="card-custom p-4 h-100">
            <h4 className="font-display h5 fw-bold mb-3 d-flex align-items-center gap-2">
              <FaMoneyBillWave className="text-primary" /> Salary Expense by Department
            </h4>
            <div style={{ height: '300px' }}>
              <Bar data={barChartData} options={{
                ...chartOptions,
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      font: { family: 'Inter' }
                    }
                  },
                  x: {
                    ticks: {
                      font: { family: 'Inter' }
                    }
                  }
                }
              }} />
            </div>
          </div>
        </div>

        {/* Attendance break-down chart */}
        <div className="col-12 col-lg-4">
          <div className="card-custom p-4 h-100">
            <h4 className="font-display h5 fw-bold mb-3 d-flex align-items-center gap-2">
              <FaUserCheck className="text-success" /> Attendance Breakdown
            </h4>
            <div style={{ height: '300px' }}>
              <Doughnut data={doughnutChartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="card-custom p-4">
        <h4 className="font-display h5 fw-bold mb-3 d-flex align-items-center gap-2">
          <FaRegListAlt className="text-primary" /> Recent Operation Activities
        </h4>
        <div className="table-responsive">
          <table className="table align-middle m-0">
            <thead>
              <tr style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                <th>Time</th>
                <th>Category</th>
                <th>Description</th>
                <th>Authorized User</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.map((act) => (
                <tr key={act.id} style={{ fontSize: '0.85rem' }}>
                  <td className="text-muted" style={{ whiteSpace: 'nowrap' }}>
                    {new Date(act.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                    ({new Date(act.time).toLocaleDateString([], { month: 'short', day: 'numeric' })})
                  </td>
                  <td>
                    <span 
                      className={`badge-custom ${
                        act.type === 'Auth' ? 'badge-pending' :
                        act.type === 'Attendance' ? 'badge-present' :
                        act.type === 'Leave' ? 'badge-leave' :
                        'badge-absent'
                      }`}
                    >
                      {act.type}
                    </span>
                  </td>
                  <td className="fw-medium text-secondary" style={{ color: 'var(--text-primary)' }}>{act.description}</td>
                  <td className="text-muted">{act.user}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
