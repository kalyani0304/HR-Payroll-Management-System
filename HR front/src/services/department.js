import apiClient, { USE_MOCK, delay } from './api';
import { db } from '../utils/mockData';

export const departmentService = {
  getAllDepartments: async () => {
    if (USE_MOCK) {
      await delay(300);
      return db.getDepartments();
    } else {
      const response = await apiClient.get('/departments');
      return response.data;
    }
  },

  addDepartment: async (deptData) => {
    if (USE_MOCK) {
      await delay(400);
      const list = db.getDepartments();
      const nextId = list.length > 0 ? Math.max(...list.map(d => d.id)) + 1 : 1;
      
      const newDept = {
        id: nextId,
        name: deptData.name,
        code: deptData.code.toUpperCase(),
        head: deptData.head || "Not Assigned",
        totalEmployees: 0
      };

      db.saveDepartments([...list, newDept]);
      db.addActivity("Department", `Created department: ${newDept.name}`, "HR Portal");
      return newDept;
    } else {
      const response = await apiClient.post('/departments', deptData);
      return response.data;
    }
  },

  updateDepartment: async (id, deptData) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(400);
      const list = db.getDepartments();
      const index = list.findIndex(d => d.id === numId);
      if (index === -1) throw new Error("Department not found.");

      const updatedDept = {
        ...list[index],
        name: deptData.name,
        code: deptData.code.toUpperCase(),
        head: deptData.head || list[index].head
      };

      list[index] = updatedDept;
      db.saveDepartments(list);
      db.addActivity("Department", `Updated department: ${updatedDept.name}`, "HR Portal");
      return updatedDept;
    } else {
      const response = await apiClient.put(`/departments/${numId}`, deptData);
      return response.data;
    }
  },

  deleteDepartment: async (id) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(400);
      const list = db.getDepartments();
      const dept = list.find(d => d.id === numId);
      if (!dept) throw new Error("Department not found.");

      if (dept.totalEmployees > 0) {
        throw new Error("Cannot delete a department that contains active employees. Reassign employees first.");
      }

      const filtered = list.filter(d => d.id !== numId);
      db.saveDepartments(filtered);
      db.addActivity("Department", `Deleted department: ${dept.name}`, "HR Portal");
      return { success: true, id: numId };
    } else {
      const response = await apiClient.delete(`/departments/${numId}`);
      return response.data;
    }
  }
};
export default departmentService;
