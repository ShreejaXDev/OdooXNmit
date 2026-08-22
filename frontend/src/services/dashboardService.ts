import { apiClient } from './api';
import { DashboardAdminData, DashboardEmployeeData } from '../types';
import { MOCK_EMPLOYEES, MOCK_LEAVES, MOCK_LEAVE_BALANCE, MOCK_ATTENDANCE_SUMMARY } from './mockData';

export const dashboardService = {
  async getAdminDashboard(): Promise<DashboardAdminData> {
    try {
      const response = await apiClient.get('/dashboard/admin');
      return response.data.data;
    } catch (error: any) {
      return {
        totalEmployees: MOCK_EMPLOYEES.length,
        presentToday: MOCK_EMPLOYEES.filter(e => e.currentStatus === 'PRESENT').length,
        onLeaveToday: MOCK_EMPLOYEES.filter(e => e.currentStatus === 'LEAVE').length,
        absentToday: MOCK_EMPLOYEES.filter(e => e.currentStatus === 'ABSENT').length,
        pendingLeaveRequests: MOCK_LEAVES.filter(l => l.status === 'PENDING').length,
        attendanceRate: 85,
        recentEmployees: MOCK_EMPLOYEES.slice(0, 5),
        recentLeaves: MOCK_LEAVES.slice(0, 4),
      };
    }
  },

  async getEmployeeDashboard(): Promise<DashboardEmployeeData> {
    try {
      const response = await apiClient.get('/dashboard/employee');
      return response.data.data;
    } catch (error: any) {
      const emp = MOCK_EMPLOYEES[0];
      return {
        employee: emp,
        todayAttendance: {
          date: new Date().toISOString().split('T')[0],
          isCheckedIn: true,
          isCheckedOut: false,
          checkInTime: '2026-08-22T09:15:00.000Z',
          checkOutTime: null,
          workDurationFormatted: '02:30',
          status: 'PRESENT',
        },
        monthlySummary: MOCK_ATTENDANCE_SUMMARY,
        leaveBalance: MOCK_LEAVE_BALANCE,
        recentLeaves: MOCK_LEAVES.filter(l => l.employeeId === emp.id || l.employeeId === 'emp-1'),
      };
    }
  },
};
