const DEFAULT_USERS = [
  { id: 1, email: "admin@peoplesync.com", password: "admin123", name: "Vikram Malhotra", role: "Admin", employeeId: 105 },
  { id: 2, email: "hr@peoplesync.com", password: "hr123", name: "Priya Patel", role: "HR", employeeId: 102 },
  { id: 3, email: "employee@peoplesync.com", password: "employee123", name: "Amit Sharma", role: "Employee", employeeId: 101 }
];

const DEFAULT_EMPLOYEES = [
  { id: 101, name: "Amit Sharma", email: "employee@peoplesync.com", phone: "+91 9876543210", department: "Engineering", role: "Software Engineer", dateOfJoining: "2023-01-15", salary: 85000, status: "Active", gender: "Male", address: "123 Tech Park, Bangalore" },
  { id: 102, name: "Priya Patel", email: "priya@peoplesync.com", phone: "+91 9876543211", department: "Human Resources", role: "HR Manager", dateOfJoining: "2022-05-10", salary: 75000, status: "Active", gender: "Female", address: "456 Corporate Towers, Mumbai" },
  { id: 103, name: "Rohan Verma", email: "rohan@peoplesync.com", phone: "+91 9876543212", department: "Marketing", role: "SEO Specialist", dateOfJoining: "2024-03-01", salary: 50000, status: "Active", gender: "Male", address: "789 Media Hub, Delhi" },
  { id: 104, name: "Neha Gupta", email: "neha@peoplesync.com", phone: "+91 9876543213", department: "Engineering", role: "UI/UX Designer", dateOfJoining: "2023-11-20", salary: 65000, status: "Active", gender: "Female", address: "101 Design Blvd, Pune" },
  { id: 105, name: "Vikram Malhotra", email: "admin@peoplesync.com", phone: "+91 9876543214", department: "Finance", role: "Finance Director", dateOfJoining: "2021-08-01", salary: 120000, status: "Active", gender: "Male", address: "55 Fin Avenue, Chennai" }
];

const DEFAULT_DEPARTMENTS = [
  { id: 1, name: "Engineering", code: "ENG", head: "Amit Sharma", totalEmployees: 2 },
  { id: 2, name: "Human Resources", code: "HR", head: "Priya Patel", totalEmployees: 1 },
  { id: 3, name: "Marketing", code: "MKT", head: "Rohan Verma", totalEmployees: 1 },
  { id: 4, name: "Finance", code: "FIN", head: "Vikram Malhotra", totalEmployees: 1 }
];

const DEFAULT_LEAVES = [
  { id: 1, employeeId: 101, employeeName: "Amit Sharma", type: "Medical Leave", startDate: "2026-08-10", endDate: "2026-08-12", status: "Approved", reason: "Fever and cold recovery", approvedBy: "Priya Patel" },
  { id: 2, employeeId: 103, employeeName: "Rohan Verma", type: "Casual Leave", startDate: "2026-08-18", endDate: "2026-08-19", status: "Pending", reason: "Family event", approvedBy: "" },
  { id: 3, employeeId: 104, employeeName: "Neha Gupta", type: "Earned Leave", startDate: "2026-07-01", endDate: "2026-07-05", status: "Approved", reason: "Summer vacation", approvedBy: "Priya Patel" },
  { id: 4, employeeId: 101, employeeName: "Amit Sharma", type: "Casual Leave", startDate: "2026-08-25", endDate: "2026-08-26", status: "Pending", reason: "Personal work", approvedBy: "" }
];

const DEFAULT_ATTENDANCE = [
  // August 1, 2026
  { id: 1, employeeId: 101, employeeName: "Amit Sharma", date: "2026-08-01", checkIn: "09:05 AM", checkOut: "06:12 PM", status: "Present" },
  { id: 2, employeeId: 102, employeeName: "Priya Patel", date: "2026-08-01", checkIn: "08:55 AM", checkOut: "05:45 PM", status: "Present" },
  { id: 3, employeeId: 103, employeeName: "Rohan Verma", date: "2026-08-01", checkIn: "", checkOut: "", status: "Absent" },
  { id: 4, employeeId: 104, employeeName: "Neha Gupta", date: "2026-08-01", checkIn: "09:15 AM", checkOut: "06:00 PM", status: "Present" },
  { id: 5, employeeId: 105, employeeName: "Vikram Malhotra", date: "2026-08-01", checkIn: "09:00 AM", checkOut: "06:30 PM", status: "Present" },
  // August 2, 2026 (Sunday - all marked leave or off, let's mark present for simplicity or leave)
  { id: 6, employeeId: 101, employeeName: "Amit Sharma", date: "2026-08-02", checkIn: "", checkOut: "", status: "Absent" },
  { id: 7, employeeId: 102, employeeName: "Priya Patel", date: "2026-08-02", checkIn: "", checkOut: "", status: "Absent" },
  { id: 8, employeeId: 103, employeeName: "Rohan Verma", date: "2026-08-02", checkIn: "", checkOut: "", status: "Absent" },
  { id: 9, employeeId: 104, employeeName: "Neha Gupta", date: "2026-08-02", checkIn: "", checkOut: "", status: "Absent" },
  { id: 10, employeeId: 105, employeeName: "Vikram Malhotra", date: "2026-08-02", checkIn: "", checkOut: "", status: "Absent" },
  // August 3, 2026 (Today - ongoing, some checked in)
  { id: 11, employeeId: 102, employeeName: "Priya Patel", date: "2026-08-03", checkIn: "08:48 AM", checkOut: "", status: "Present" },
  { id: 12, employeeId: 104, employeeName: "Neha Gupta", date: "2026-08-03", checkIn: "09:10 AM", checkOut: "", status: "Present" },
  { id: 13, employeeId: 105, employeeName: "Vikram Malhotra", date: "2026-08-03", checkIn: "09:02 AM", checkOut: "", status: "Present" }
];

const DEFAULT_PAYROLL = [
  { id: 1, employeeId: 101, employeeName: "Amit Sharma", month: "2026-07", baseSalary: 85000, allowance: 8500, deduction: 4250, netSalary: 89250, status: "Paid", paidDate: "2026-07-31" },
  { id: 2, employeeId: 102, employeeName: "Priya Patel", month: "2026-07", baseSalary: 75000, allowance: 7500, deduction: 3750, netSalary: 78750, status: "Paid", paidDate: "2026-07-31" },
  { id: 3, employeeId: 103, employeeName: "Rohan Verma", month: "2026-07", baseSalary: 50000, allowance: 5000, deduction: 2500, netSalary: 52500, status: "Paid", paidDate: "2026-07-31" },
  { id: 4, employeeId: 104, employeeName: "Neha Gupta", month: "2026-07", baseSalary: 65000, allowance: 6500, deduction: 3250, netSalary: 68250, status: "Paid", paidDate: "2026-07-31" },
  { id: 5, employeeId: 105, employeeName: "Vikram Malhotra", month: "2026-07", baseSalary: 120000, allowance: 12000, deduction: 6000, netSalary: 126000, status: "Paid", paidDate: "2026-07-31" }
];

const DEFAULT_ACTIVITIES = [
  { id: 1, time: "2026-08-03T09:10:00Z", type: "Attendance", description: "Priya Patel checked in.", user: "Priya Patel" },
  { id: 2, time: "2026-08-03T09:02:00Z", type: "Attendance", description: "Vikram Malhotra checked in.", user: "Vikram Malhotra" },
  { id: 3, time: "2026-08-02T18:00:00Z", type: "Leave", description: "Amit Sharma applied for Casual Leave.", user: "Amit Sharma" },
  { id: 4, time: "2026-07-31T17:30:00Z", type: "Payroll", description: "Monthly payroll generated for July 2026.", user: "Priya Patel" }
];

// Helper to initialize and retrieve from localStorage
const getStore = (key, fallback) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  return JSON.parse(data);
};

const saveStore = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const db = {
  getUsers: () => getStore("ps_users", DEFAULT_USERS),
  saveUsers: (data) => saveStore("ps_users", data),

  getEmployees: () => getStore("ps_employees", DEFAULT_EMPLOYEES),
  saveEmployees: (data) => saveStore("ps_employees", data),

  getDepartments: () => getStore("ps_departments", DEFAULT_DEPARTMENTS),
  saveDepartments: (data) => saveStore("ps_departments", data),

  getLeaves: () => getStore("ps_leaves", DEFAULT_LEAVES),
  saveLeaves: (data) => saveStore("ps_leaves", data),

  getAttendance: () => getStore("ps_attendance", DEFAULT_ATTENDANCE),
  saveAttendance: (data) => saveStore("ps_attendance", data),

  getPayroll: () => getStore("ps_payroll", DEFAULT_PAYROLL),
  savePayroll: (data) => saveStore("ps_payroll", data),

  getActivities: () => getStore("ps_activities", DEFAULT_ACTIVITIES),
  saveActivities: (data) => saveStore("ps_activities", data),

  addActivity: (type, description, user) => {
    const activities = db.getActivities();
    const newActivity = {
      id: Date.now(),
      time: new Date().toISOString(),
      type,
      description,
      user
    };
    db.saveActivities([newActivity, ...activities].slice(0, 50));
  }
};
