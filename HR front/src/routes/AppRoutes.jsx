import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from '../components/ProtectedRoute';

// Authentication Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Dashboard Page
import Dashboard from '../pages/dashboard/Dashboard';

// Employee Module Pages
import EmployeeList from '../pages/employee/EmployeeList';
import AddEmployee from '../pages/employee/AddEmployee';
import EditEmployee from '../pages/employee/EditEmployee';
import ViewEmployee from '../pages/employee/ViewEmployee';

// Department Module Pages
import DepartmentList from '../pages/department/DepartmentList';

// Attendance Module Page
import DailyAttendance from '../pages/attendance/DailyAttendance';

// Leave Module Page
import LeaveManager from '../pages/leave/LeaveManager';

// Payroll Module Page
import PayrollManager from '../pages/payroll/PayrollManager';

// Reports Module Page
import Reports from '../pages/reports/Reports';

// Profile Module Page
import Profile from '../pages/profile/Profile';

// Settings Module Page
import Settings from '../pages/settings/Settings';

// Error Page
import ErrorPage from '../components/ErrorPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public/Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Protected Main/Dashboard Routes */}
      <Route 
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        
        {/* Employees Module */}
        <Route path="/employees" element={<EmployeeList />} />
        <Route 
          path="/employees/add" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'HR']}>
              <AddEmployee />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/employees/edit/:id" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'HR']}>
              <EditEmployee />
            </ProtectedRoute>
          } 
        />
        <Route path="/employees/view/:id" element={<ViewEmployee />} />

        {/* Departments Module - Restricted to Admin/HR */}
        <Route 
          path="/departments" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'HR']}>
              <DepartmentList />
            </ProtectedRoute>
          } 
        />

        {/* Attendance Module */}
        <Route path="/attendance" element={<DailyAttendance />} />

        {/* Leaves Module */}
        <Route path="/leaves" element={<LeaveManager />} />

        {/* Payroll Module */}
        <Route path="/payroll" element={<PayrollManager />} />

        {/* Reports Module - Restricted to Admin/HR */}
        <Route 
          path="/reports" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'HR']}>
              <Reports />
            </ProtectedRoute>
          } 
        />

        {/* Profile Module */}
        <Route path="/profile" element={<Profile />} />

        {/* Settings Module */}
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Error Fallbacks */}
      <Route path="/error" element={<ErrorPage />} />
      <Route path="/forbidden" element={<ErrorPage code="403" />} />
      
      {/* 404 Route */}
      <Route path="*" element={<ErrorPage code="404" />} />
    </Routes>
  );
};

export default AppRoutes;
