import { apiClient } from './api';
import { AttendanceRecord, AttendanceSummary, TodayAttendanceStatus } from '../types';
import { MOCK_ATTENDANCE, MOCK_ATTENDANCE_SUMMARY } from './mockData';

export const attendanceService = {
  async checkIn(): Promise<{ attendance: AttendanceRecord; message: string }> {
    try {
      const response = await apiClient.post('/attendance/check-in');
      return response.data.data;
    } catch (error: any) {
      // Mock Check-in fallback
      const now = new Date().toISOString();
      const newRec: AttendanceRecord = {
        id: `att-${Date.now()}`,
        employeeId: 'emp-1',
        date: new Date().toISOString().split('T')[0],
        checkInTime: now,
        checkOutTime: null,
        workHours: 0,
        workDurationFormatted: '00:01',
        status: 'PRESENT',
      };
      MOCK_ATTENDANCE.unshift(newRec);
      return {
        attendance: newRec,
        message: 'Checked in successfully at ' + new Date().toLocaleTimeString(),
      };
    }
  },

  async checkOut(): Promise<{ attendance: AttendanceRecord; message: string }> {
    try {
      const response = await apiClient.post('/attendance/check-out');
      return response.data.data;
    } catch (error: any) {
      // Mock Check-out fallback
      const now = new Date().toISOString();
      const existing = MOCK_ATTENDANCE[0];
      if (existing) {
        existing.checkOutTime = now;
        existing.workHours = 8.5;
        existing.workDurationFormatted = '08:30';
        existing.extraHours = 0.5;
        return {
          attendance: existing,
          message: 'Checked out successfully. Duration: 08:30 hrs',
        };
      }
      throw error;
    }
  },

  async getTodayStatus(): Promise<TodayAttendanceStatus> {
    try {
      const response = await apiClient.get('/attendance/today');
      return response.data.data;
    } catch (error: any) {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayRec = MOCK_ATTENDANCE.find(a => a.date === todayStr && a.employeeId === 'emp-1');
      
      if (todayRec) {
        return {
          date: todayStr,
          isCheckedIn: !!todayRec.checkInTime,
          isCheckedOut: !!todayRec.checkOutTime,
          checkInTime: todayRec.checkInTime,
          checkOutTime: todayRec.checkOutTime,
          workDurationFormatted: todayRec.workDurationFormatted || '02:30',
          status: todayRec.status,
        };
      }
      return {
        date: todayStr,
        isCheckedIn: false,
        isCheckedOut: false,
        checkInTime: null,
        checkOutTime: null,
        workDurationFormatted: '00:00',
        status: 'ABSENT',
      };
    }
  },

  async getMyHistory(): Promise<{ records: AttendanceRecord[]; summary: AttendanceSummary }> {
    try {
      const response = await apiClient.get('/attendance/my-history');
      return {
        records: response.data.data.records || response.data.data,
        summary: response.data.data.summary || MOCK_ATTENDANCE_SUMMARY,
      };
    } catch (error: any) {
      return {
        records: MOCK_ATTENDANCE.filter(a => a.employeeId === 'emp-1'),
        summary: MOCK_ATTENDANCE_SUMMARY,
      };
    }
  },

  async getAllAttendance(params?: { date?: string; department?: string; status?: string; search?: string }): Promise<{ records: AttendanceRecord[]; summary: AttendanceSummary }> {
    try {
      const response = await apiClient.get('/attendance/all', { params });
      return {
        records: response.data.data.records || response.data.data,
        summary: response.data.data.summary || MOCK_ATTENDANCE_SUMMARY,
      };
    } catch (error: any) {
      let filtered = [...MOCK_ATTENDANCE];
      if (params?.status && params.status !== 'All') {
        filtered = filtered.filter(a => a.status === params.status);
      }
      if (params?.department && params.department !== 'All Departments') {
        filtered = filtered.filter(a => a.employee?.department === params.department);
      }
      return {
        records: filtered,
        summary: {
          daysPresent: filtered.filter(r => r.status === 'PRESENT').length,
          daysAbsent: filtered.filter(r => r.status === 'ABSENT').length,
          leaveDays: filtered.filter(r => r.status === 'LEAVE').length,
          halfDays: filtered.filter(r => r.status === 'HALF_DAY').length,
          totalWorkingDays: 22,
          totalWorkHours: 180,
          totalExtraHours: 12,
          attendanceRate: 85,
        },
      };
    }
  },
};
