import apiClient, { USE_MOCK, delay } from './api';
import { db } from '../utils/mockData';

export const attendanceService = {
  getDailyAttendance: async (date) => {
    if (USE_MOCK) {
      await delay(350);
      const list = db.getAttendance();
      const employees = db.getEmployees();
      
      // Filter for the specified date
      const dailyRecords = list.filter(r => r.date === date);

      // Create attendance list for ALL active employees on that date.
      // If a record doesn't exist for an employee, we create a default "Absent" placeholder.
      const result = employees.map(emp => {
        const record = dailyRecords.find(r => r.employeeId === emp.id);
        if (record) return record;
        return {
          id: `temp-${emp.id}-${date}`,
          employeeId: emp.id,
          employeeName: emp.name,
          date: date,
          checkIn: "",
          checkOut: "",
          status: "Absent"
        };
      });

      return result;
    } else {
      const response = await apiClient.get('/attendance/daily', { params: { date } });
      return response.data;
    }
  },

  getEmployeeAttendanceHistory: async (employeeId) => {
    const numId = parseInt(employeeId);
    if (USE_MOCK) {
      await delay(300);
      const list = db.getAttendance();
      return list.filter(r => r.employeeId === numId).sort((a,b) => b.date.localeCompare(a.date));
    } else {
      const response = await apiClient.get(`/attendance/employee/${numId}`);
      return response.data;
    }
  },

  getTodayStatus: async (employeeId) => {
    const numId = parseInt(employeeId);
    const todayStr = new Date().toISOString().split('T')[0];
    
    if (USE_MOCK) {
      await delay(200);
      const list = db.getAttendance();
      const todayRecord = list.find(r => r.employeeId === numId && r.date === todayStr);
      return todayRecord || { checkedIn: false, checkedOut: false, record: null };
    } else {
      const response = await apiClient.get(`/attendance/today-status/${numId}`);
      return response.data;
    }
  },

  checkIn: async (employeeId) => {
    const numId = parseInt(employeeId);
    const todayStr = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (USE_MOCK) {
      await delay(500);
      const list = db.getAttendance();
      const employees = db.getEmployees();
      const emp = employees.find(e => e.id === numId);
      if (!emp) throw new Error("Employee not found.");

      const index = list.findIndex(r => r.employeeId === numId && r.date === todayStr);
      
      let newRecord;
      if (index !== -1) {
        if (list[index].checkIn) {
          throw new Error("Already checked in today.");
        }
        list[index].checkIn = nowTime;
        list[index].status = "Present";
        newRecord = list[index];
      } else {
        newRecord = {
          id: list.length > 0 ? Math.max(...list.map(r => typeof r.id === 'number' ? r.id : 0)) + 1 : 1,
          employeeId: numId,
          employeeName: emp.name,
          date: todayStr,
          checkIn: nowTime,
          checkOut: "",
          status: "Present"
        };
        list.push(newRecord);
      }

      db.saveAttendance(list);
      db.addActivity("Attendance", `${emp.name} checked in at ${nowTime}.`, emp.name);
      return newRecord;
    } else {
      const response = await apiClient.post('/attendance/check-in', { employeeId });
      return response.data;
    }
  },

  checkOut: async (employeeId) => {
    const numId = parseInt(employeeId);
    const todayStr = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (USE_MOCK) {
      await delay(500);
      const list = db.getAttendance();
      const employees = db.getEmployees();
      const emp = employees.find(e => e.id === numId);
      if (!emp) throw new Error("Employee not found.");

      const index = list.findIndex(r => r.employeeId === numId && r.date === todayStr);
      if (index === -1 || !list[index].checkIn) {
        throw new Error("You must check in first before checking out.");
      }
      
      if (list[index].checkOut) {
        throw new Error("Already checked out today.");
      }

      list[index].checkOut = nowTime;
      db.saveAttendance(list);
      db.addActivity("Attendance", `${emp.name} checked out at ${nowTime}.`, emp.name);
      return list[index];
    } else {
      const response = await apiClient.post('/attendance/check-out', { employeeId });
      return response.data;
    }
  },

  updateAttendance: async (recordData) => {
    const { id, employeeId, date, checkIn, checkOut, status } = recordData;
    const numEmpId = parseInt(employeeId);
    
    if (USE_MOCK) {
      await delay(400);
      const list = db.getAttendance();
      const employees = db.getEmployees();
      const emp = employees.find(e => e.id === numEmpId);
      
      const recordIndex = list.findIndex(r => r.employeeId === numEmpId && r.date === date);
      
      if (recordIndex !== -1) {
        list[recordIndex] = {
          ...list[recordIndex],
          checkIn,
          checkOut,
          status
        };
      } else {
        const nextId = list.length > 0 ? Math.max(...list.map(r => typeof r.id === 'number' ? r.id : 0)) + 1 : 1;
        list.push({
          id: nextId,
          employeeId: numEmpId,
          employeeName: emp ? emp.name : `Employee #${numEmpId}`,
          date,
          checkIn,
          checkOut,
          status
        });
      }

      db.saveAttendance(list);
      db.addActivity("Attendance", `Attendance updated for ${emp ? emp.name : `Employee #${numEmpId}`} on ${date}.`, "HR Portal");
      return { success: true };
    } else {
      const response = await apiClient.put('/attendance/update', recordData);
      return response.data;
    }
  }
};
export default attendanceService;
