import apiClient, { USE_MOCK, delay } from './api';
import { db } from '../utils/mockData';

export const payrollService = {
  getSalaryList: async (filters = {}) => {
    if (USE_MOCK) {
      await delay(350);
      let list = db.getPayroll();

      if (filters.month) {
        list = list.filter(p => p.month === filters.month);
      }
      
      if (filters.employeeId) {
        list = list.filter(p => p.employeeId === parseInt(filters.employeeId));
      }

      return list;
    } else {
      const response = await apiClient.get('/payroll', { params: filters });
      return response.data;
    }
  },

  getSalaryById: async (id) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(300);
      const list = db.getPayroll();
      const entry = list.find(p => p.id === numId);
      if (!entry) throw new Error("Salary slip not found.");
      return entry;
    } else {
      const response = await apiClient.get(`/payroll/${numId}`);
      return response.data;
    }
  },

  generateSalary: async (month, generatedByName) => {
    if (USE_MOCK) {
      await delay(800);
      const payrollList = db.getPayroll();
      const employees = db.getEmployees();

      // Check if salaries are already generated for this month
      const alreadyGenerated = payrollList.some(p => p.month === month);
      if (alreadyGenerated) {
        throw new Error(`Payroll for the month of ${month} has already been generated.`);
      }

      // Generate for all active employees
      const activeEmployees = employees.filter(e => e.status === "Active");
      if (activeEmployees.length === 0) {
        throw new Error("No active employees found to generate payroll.");
      }

      const generatedRecords = [];
      let currentId = payrollList.length > 0 ? Math.max(...payrollList.map(p => p.id)) : 0;

      activeEmployees.forEach(emp => {
        currentId++;
        const base = emp.salary;
        const allowance = Math.round(base * 0.1); // 10% allowance
        const deduction = Math.round(base * 0.05); // 5% PF deduction
        const net = base + allowance - deduction;

        generatedRecords.push({
          id: currentId,
          employeeId: emp.id,
          employeeName: emp.name,
          month: month,
          baseSalary: base,
          allowance: allowance,
          deduction: deduction,
          netSalary: net,
          status: "Pending", // Generated but not paid
          paidDate: ""
        });
      });

      const updatedList = [...payrollList, ...generatedRecords];
      db.savePayroll(updatedList);
      db.addActivity("Payroll", `Payroll generated for the month of ${month} by ${generatedByName}.`, generatedByName);

      return generatedRecords;
    } else {
      const response = await apiClient.post('/payroll/generate', { month, generatedBy: generatedByName });
      return response.data;
    }
  },

  paySalary: async (id) => {
    const numId = parseInt(id);
    if (USE_MOCK) {
      await delay(400);
      const list = db.getPayroll();
      const index = list.findIndex(p => p.id === numId);
      if (index === -1) throw new Error("Salary record not found.");

      const todayStr = new Date().toISOString().split('T')[0];
      list[index].status = "Paid";
      list[index].paidDate = todayStr;

      db.savePayroll(list);
      db.addActivity("Payroll", `Salary paid to ${list[index].employeeName} for ${list[index].month}.`, "System");
      return list[index];
    } else {
      const response = await apiClient.put(`/payroll/pay/${numId}`);
      return response.data;
    }
  }
};
export default payrollService;
