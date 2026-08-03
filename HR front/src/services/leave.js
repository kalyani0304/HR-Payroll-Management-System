import apiClient, { USE_MOCK, delay } from './api';
import { db } from '../utils/mockData';

export const leaveService = {
  getAllLeaves: async (filters = {}) => {
    if (USE_MOCK) {
      await delay(350);
      let list = db.getLeaves();

      if (filters.status && filters.status !== "All") {
        list = list.filter(l => l.status === filters.status);
      }
      
      if (filters.employeeId) {
        list = list.filter(l => l.employeeId === parseInt(filters.employeeId));
      }

      return list.sort((a, b) => b.id - a.id);
    } else {
      const response = await apiClient.get('/leaves', { params: filters });
      return response.data;
    }
  },

  getEmployeeLeaves: async (employeeId) => {
    const numId = parseInt(employeeId);
    if (USE_MOCK) {
      await delay(300);
      const list = db.getLeaves();
      return list.filter(l => l.employeeId === numId).sort((a, b) => b.id - a.id);
    } else {
      const response = await apiClient.get(`/leaves/employee/${numId}`);
      return response.data;
    }
  },

  applyLeave: async (leaveData) => {
    if (USE_MOCK) {
      await delay(500);
      const list = db.getLeaves();
      const employees = db.getEmployees();
      const emp = employees.find(e => e.id === parseInt(leaveData.employeeId));
      if (!emp) throw new Error("Employee not found.");

      const nextId = list.length > 0 ? Math.max(...list.map(l => l.id)) + 1 : 1;
      
      const newLeave = {
        id: nextId,
        employeeId: emp.id,
        employeeName: emp.name,
        type: leaveData.type,
        startDate: leaveData.startDate,
        endDate: leaveData.endDate,
        status: "Pending",
        reason: leaveData.reason,
        approvedBy: ""
      };

      db.saveLeaves([newLeave, ...list]);
      db.addActivity("Leave", `${emp.name} requested leave (${newLeave.type}) from ${newLeave.startDate} to ${newLeave.endDate}.`, emp.name);
      return newLeave;
    } else {
      const response = await apiClient.post('/leaves', leaveData);
      return response.data;
    }
  },

  approveRejectLeave: async (id, status, approverName) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(500);
      const list = db.getLeaves();
      const index = list.findIndex(l => l.id === numId);
      if (index === -1) throw new Error("Leave request not found.");

      const request = list[index];
      request.status = status;
      request.approvedBy = approverName;
      
      list[index] = request;
      db.saveLeaves(list);

      // If approved, log attendance overrides or status for those dates
      db.addActivity("Leave", `Leave request for ${request.employeeName} was ${status.toLowerCase()} by ${approverName}.`, approverName);
      
      // Update employee status temporarily if leave is happening now
      if (status === "Approved") {
        const todayStr = new Date().toISOString().split('T')[0];
        const isCurrentlyOnLeave = todayStr >= request.startDate && todayStr <= request.endDate;
        if (isCurrentlyOnLeave) {
          // Add/Update attendance today to "Leave"
          const attendanceList = db.getAttendance();
          const attIndex = attendanceList.findIndex(r => r.employeeId === request.employeeId && r.date === todayStr);
          if (attIndex !== -1) {
            attendanceList[attIndex].status = "Leave";
            attendanceList[attIndex].checkIn = "";
            attendanceList[attIndex].checkOut = "";
          } else {
            attendanceList.push({
              id: attendanceList.length > 0 ? Math.max(...attendanceList.map(a => a.id)) + 1 : 1,
              employeeId: request.employeeId,
              employeeName: request.employeeName,
              date: todayStr,
              checkIn: "",
              checkOut: "",
              status: "Leave"
            });
          }
          db.saveAttendance(attendanceList);
        }
      }

      return request;
    } else {
      const response = await apiClient.put(`/leaves/approve-reject/${numId}`, { status, approvedBy: approverName });
      return response.data;
    }
  },

  getLeaveBalance: async (employeeId) => {
    const numId = parseInt(employeeId);
    if (USE_MOCK) {
      await delay(200);
      // Mock static leave categories
      return [
        { type: "Casual Leave", total: 12, used: 4, available: 8 },
        { type: "Medical Leave", total: 10, used: 2, available: 8 },
        { type: "Earned Leave", total: 15, used: 5, available: 10 }
      ];
    } else {
      const response = await apiClient.get(`/leaves/balance/${numId}`);
      return response.data;
    }
  }
};
export default leaveService;
