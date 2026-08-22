import { apiClient } from './api';
import { LeaveRequest, LeaveBalance, LeaveType } from '../types';
import { MOCK_LEAVES, MOCK_LEAVE_BALANCE } from './mockData';

export interface CreateLeaveDTO {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  attachment?: File;
}

export const leaveService = {
  async createRequest(data: CreateLeaveDTO): Promise<LeaveRequest> {
    try {
      const formData = new FormData();
      formData.append('leaveType', data.leaveType);
      formData.append('startDate', data.startDate);
      formData.append('endDate', data.endDate);
      formData.append('reason', data.reason);
      if (data.attachment) {
        formData.append('attachment', data.attachment);
      }

      const response = await apiClient.post('/leaves', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error: any) {
      // Mock creation fallback
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      const daysCount = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

      const newLeave: LeaveRequest = {
        id: `leave-${Date.now()}`,
        employeeId: 'emp-1',
        employee: {
          id: 'emp-1',
          fullName: 'John Doe',
          employeeId: 'OIJO20230001',
          department: 'Engineering',
        },
        leaveType: data.leaveType,
        startDate: data.startDate,
        endDate: data.endDate,
        daysCount,
        reason: data.reason,
        attachmentUrl: data.attachment ? data.attachment.name : null,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };

      MOCK_LEAVES.unshift(newLeave);
      return newLeave;
    }
  },

  async getMyRequests(): Promise<LeaveRequest[]> {
    try {
      const response = await apiClient.get('/leaves/my-requests');
      return response.data.data;
    } catch (error: any) {
      return MOCK_LEAVES.filter(l => l.employeeId === 'emp-1');
    }
  },

  async getBalance(): Promise<LeaveBalance> {
    try {
      const response = await apiClient.get('/leaves/balance');
      return response.data.data;
    } catch (error: any) {
      return MOCK_LEAVE_BALANCE;
    }
  },

  async getAllRequests(params?: { status?: string; department?: string }): Promise<LeaveRequest[]> {
    try {
      const response = await apiClient.get('/leaves/all', { params });
      return response.data.data;
    } catch (error: any) {
      let result = [...MOCK_LEAVES];
      if (params?.status && params.status !== 'All') {
        result = result.filter(r => r.status === params.status);
      }
      return result;
    }
  },

  async approveRequest(id: string, adminComments?: string): Promise<LeaveRequest> {
    try {
      const response = await apiClient.post(`/leaves/${id}/approve`, { adminComments });
      return response.data.data;
    } catch (error: any) {
      const found = MOCK_LEAVES.find(l => l.id === id);
      if (found) {
        found.status = 'APPROVED';
        found.adminComments = adminComments || 'Approved by HR';
        found.reviewedAt = new Date().toISOString();
        found.reviewedBy = 'Sarah Jenkins';
        return found;
      }
      throw error;
    }
  },

  async rejectRequest(id: string, adminComments?: string): Promise<LeaveRequest> {
    try {
      const response = await apiClient.post(`/leaves/${id}/reject`, { adminComments });
      return response.data.data;
    } catch (error: any) {
      const found = MOCK_LEAVES.find(l => l.id === id);
      if (found) {
        found.status = 'REJECTED';
        found.adminComments = adminComments || 'Rejected by HR';
        found.reviewedAt = new Date().toISOString();
        found.reviewedBy = 'Sarah Jenkins';
        return found;
      }
      throw error;
    }
  },
};
