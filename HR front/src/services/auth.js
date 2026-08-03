import apiClient, { USE_MOCK, delay } from './api';
import { db } from '../utils/mockData';

export const authService = {
  login: async (email, password) => {
    if (USE_MOCK) {
      await delay(600);
      const users = db.getUsers();
      const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        throw new Error("Invalid email or password.");
      }
      
      if (user.password !== password) {
        throw new Error("Invalid email or password.");
      }

      // Generate a mock JWT token
      const mockToken = `mock-jwt-token-xyz-${user.id}-${Date.now()}`;
      
      // Get associated employee details if any
      const employees = db.getEmployees();
      const employee = employees.find(emp => emp.id === user.employeeId);
      
      const userData = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        employeeId: user.employeeId,
        avatar: employee ? employee.avatar : ""
      };

      localStorage.setItem('ps_token', mockToken);
      localStorage.setItem('ps_user', JSON.stringify(userData));
      
      db.addActivity("Auth", `${user.name} logged in.`, user.name);
      
      return { token: mockToken, user: userData };
    } else {
      const response = await apiClient.post('/auth/login', { email, password });
      localStorage.setItem('ps_token', response.data.token);
      localStorage.setItem('ps_user', JSON.stringify(response.data.user));
      return response.data;
    }
  },

  register: async (registerData) => {
    if (USE_MOCK) {
      await delay(800);
      const users = db.getUsers();
      const employees = db.getEmployees();

      // Check if email already exists
      const existingUser = users.find(u => u.email.toLowerCase() === registerData.email.toLowerCase());
      if (existingUser) {
        throw new Error("Email already registered.");
      }

      // Generate IDs
      const nextEmpId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 101;
      const nextUserId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;

      // Create new employee
      const newEmployee = {
        id: nextEmpId,
        name: registerData.name,
        email: registerData.email,
        phone: registerData.phone || "",
        department: registerData.department || "Engineering",
        role: registerData.role || "Software Engineer",
        dateOfJoining: new Date().toISOString().split('T')[0],
        salary: 40000, // Default base salary
        status: "Active",
        gender: registerData.gender || "Male",
        address: registerData.address || ""
      };

      // Create new user
      const newUser = {
        id: nextUserId,
        email: registerData.email,
        password: registerData.password,
        name: registerData.name,
        role: "Employee", // Default registration role
        employeeId: nextEmpId
      };

      // Save to localStorage
      db.saveEmployees([...employees, newEmployee]);
      db.saveUsers([...users, newUser]);

      // Update Department counts
      const depts = db.getDepartments();
      const updatedDepts = depts.map(d => {
        if (d.name === newEmployee.department) {
          return { ...d, totalEmployees: d.totalEmployees + 1 };
        }
        return d;
      });
      db.saveDepartments(updatedDepts);

      db.addActivity("Auth", `New employee account registered: ${registerData.name}`, "System");

      return { success: true, message: "Registration successful! You can now log in." };
    } else {
      const response = await apiClient.post('/auth/register', registerData);
      return response.data;
    }
  },

  forgotPassword: async (email) => {
    if (USE_MOCK) {
      await delay(500);
      const users = db.getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        throw new Error("Email not found.");
      }
      db.addActivity("Auth", `Password reset link requested for ${email}`, "System");
      return { success: true, message: "Password reset link sent to your email." };
    } else {
      const response = await apiClient.post('/auth/forgot-password', { email });
      return response.data;
    }
  },

  resetPassword: async (token, password) => {
    if (USE_MOCK) {
      await delay(600);
      // Simulate validating token and resetting password
      const users = db.getUsers();
      // For mock: token encodes user ID, e.g. "mock-token-1"
      let userId = 3; // default employee
      if (token && token.includes('-')) {
        const parts = token.split('-');
        const parsed = parseInt(parts[parts.length - 1]);
        if (!isNaN(parsed)) userId = parsed;
      }

      const updatedUsers = users.map(u => {
        if (u.id === userId) {
          db.addActivity("Auth", `${u.name} reset their password.`, u.name);
          return { ...u, password: password };
        }
        return u;
      });

      db.saveUsers(updatedUsers);
      return { success: true, message: "Password reset successful. You can now login with your new password." };
    } else {
      const response = await apiClient.post('/auth/reset-password', { token, password });
      return response.data;
    }
  },

  logout: () => {
    const user = JSON.parse(localStorage.getItem('ps_user') || '{}');
    if (user && user.name) {
      db.addActivity("Auth", `${user.name} logged out.`, user.name);
    }
    localStorage.removeItem('ps_token');
    localStorage.removeItem('ps_user');
    return true;
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('ps_user');
    return user ? JSON.parse(user) : null;
  }
};
export default authService;
