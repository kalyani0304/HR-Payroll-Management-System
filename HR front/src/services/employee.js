import apiClient, { USE_MOCK, delay } from './api';
import { db } from '../utils/mockData';

export const employeeService = {
  getAllEmployees: async (filters = {}) => {
    if (USE_MOCK) {
      await delay(400);
      let list = db.getEmployees();

      // Search filter
      if (filters.search) {
        const query = filters.search.toLowerCase();
        list = list.filter(
          emp => 
            emp.name.toLowerCase().includes(query) ||
            emp.email.toLowerCase().includes(query) ||
            emp.id.toString().includes(query) ||
            emp.role.toLowerCase().includes(query)
        );
      }

      // Department filter
      if (filters.department && filters.department !== "All") {
        list = list.filter(emp => emp.department === filters.department);
      }

      // Status filter
      if (filters.status && filters.status !== "All") {
        list = list.filter(emp => emp.status === filters.status);
      }

      // Sorting
      if (filters.sortBy) {
        const field = filters.sortBy;
        const desc = filters.sortDesc;
        list.sort((a, b) => {
          let valA = a[field];
          let valB = b[field];
          if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
          }
          if (valA < valB) return desc ? 1 : -1;
          if (valA > valB) return desc ? -1 : 1;
          return 0;
        });
      }

      return list;
    } else {
      const response = await apiClient.get('/employees', { params: filters });
      return response.data;
    }
  },

  getEmployeeById: async (id) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(300);
      const list = db.getEmployees();
      const emp = list.find(e => e.id === numId);
      if (!emp) throw new Error("Employee not found.");
      return emp;
    } else {
      const response = await apiClient.get(`/employees/${numId}`);
      return response.data;
    }
  },

  addEmployee: async (empData) => {
    if (USE_MOCK) {
      await delay(500);
      const list = db.getEmployees();
      
      // Auto-increment ID
      const nextId = list.length > 0 ? Math.max(...list.map(e => e.id)) + 1 : 101;
      
      const newEmp = {
        id: nextId,
        ...empData,
        salary: parseFloat(empData.salary) || 30000,
        status: empData.status || "Active"
      };

      db.saveEmployees([...list, newEmp]);

      // Update Department employee count
      const depts = db.getDepartments();
      const updatedDepts = depts.map(d => {
        if (d.name === newEmp.department) {
          return { ...d, totalEmployees: d.totalEmployees + 1 };
        }
        return d;
      });
      db.saveDepartments(updatedDepts);

      db.addActivity("Employee", `Added new employee: ${newEmp.name}`, "HR Portal");

      return newEmp;
    } else {
      const response = await apiClient.post('/employees', empData);
      return response.data;
    }
  },

  updateEmployee: async (id, empData) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(500);
      const list = db.getEmployees();
      const index = list.findIndex(e => e.id === numId);
      if (index === -1) throw new Error("Employee not found.");

      const oldEmp = list[index];
      const updatedEmp = {
        ...oldEmp,
        ...empData,
        salary: parseFloat(empData.salary) || oldEmp.salary
      };

      list[index] = updatedEmp;
      db.saveEmployees(list);

      // If department changed, update totals
      if (oldEmp.department !== updatedEmp.department) {
        const depts = db.getDepartments();
        const updatedDepts = depts.map(d => {
          let count = d.totalEmployees;
          if (d.name === oldEmp.department) count = Math.max(0, count - 1);
          if (d.name === updatedEmp.department) count = count + 1;
          return { ...d, totalEmployees: count };
        });
        db.saveDepartments(updatedDepts);
      }

      db.addActivity("Employee", `Updated employee details: ${updatedEmp.name}`, "HR Portal");

      return updatedEmp;
    } else {
      const response = await apiClient.put(`/employees/${numId}`, empData);
      return response.data;
    }
  },

  deleteEmployee: async (id) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(500);
      const list = db.getEmployees();
      const emp = list.find(e => e.id === numId);
      if (!emp) throw new Error("Employee not found.");

      const filtered = list.filter(e => e.id !== numId);
      db.saveEmployees(filtered);

      // Reduce Department employee count
      const depts = db.getDepartments();
      const updatedDepts = depts.map(d => {
        if (d.name === emp.department) {
          return { ...d, totalEmployees: Math.max(0, d.totalEmployees - 1) };
        }
        return d;
      });
      db.saveDepartments(updatedDepts);

      db.addActivity("Employee", `Terminated employee record: ${emp.name}`, "HR Portal");

      return { success: true, id: numId };
    } else {
      const response = await apiClient.delete(`/employees/${numId}`);
      return response.data;
    }
  }
};
export default employeeService;
