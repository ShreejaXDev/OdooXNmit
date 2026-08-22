import { apiClient } from './api';
import { Employee } from '../types';
import { MOCK_EMPLOYEES } from './mockData';

export interface CreateEmployeeDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department: string;
  designation: string;
  joiningDate: string;
  baseWage: number;
}

export interface CreateEmployeeResponse {
  employee: Employee;
  credentials: {
    employeeId: string;
    email: string;
    temporaryPassword: string;
    note: string;
  };
}

export const employeeService = {
  async getEmployees(params?: { search?: string; department?: string; status?: string; page?: number; limit?: number }): Promise<{ employees: Employee[]; total: number }> {
    try {
      const response = await apiClient.get('/employees', { params });
      return {
        employees: response.data.data.employees || response.data.data,
        total: response.data.meta?.total || response.data.data.length,
      };
    } catch (error: any) {
      // Mock Fallback
      let result = [...MOCK_EMPLOYEES];
      if (params?.search) {
        const query = params.search.toLowerCase();
        result = result.filter(
          e => e.fullName.toLowerCase().includes(query) ||
               e.email.toLowerCase().includes(query) ||
               e.employeeId.toLowerCase().includes(query)
        );
      }
      if (params?.department && params.department !== 'All Departments') {
        result = result.filter(e => e.department === params.department);
      }
      if (params?.status && params.status !== 'All') {
        result = result.filter(e => e.currentStatus === params.status);
      }
      return { employees: result, total: result.length };
    }
  },

  async getEmployeeById(id: string): Promise<Employee> {
    try {
      const response = await apiClient.get(`/employees/${id}`);
      return response.data.data;
    } catch (error: any) {
      const found = MOCK_EMPLOYEES.find(e => e.id === id || e.employeeId === id);
      if (found) return found;
      throw error;
    }
  },

  async createEmployee(data: CreateEmployeeDTO): Promise<CreateEmployeeResponse> {
    try {
      const response = await apiClient.post('/employees', data);
      return response.data.data;
    } catch (error: any) {
      // Generate synthetic ID and temporary password matching Dayflow standard
      const companyCode = 'OI';
      const namePart = (data.firstName.substring(0, 1) + data.lastName.substring(0, 1)).toUpperCase();
      const year = new Date().getFullYear();
      const serial = String(MOCK_EMPLOYEES.length + 1).padStart(4, '0');
      const generatedId = `${companyCode}${namePart}${year}${serial}`;
      const tempPass = `Temp@${Math.random().toString(36).substring(2, 8).toUpperCase()}!`;

      const newEmp: Employee = {
        id: `emp-${Date.now()}`,
        employeeId: generatedId,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName: `${data.firstName} ${data.lastName}`,
        email: data.email,
        phone: data.phone || '',
        company: 'Dayflow Inc.',
        department: data.department,
        designation: data.designation,
        joiningDate: data.joiningDate,
        baseWage: Number(data.baseWage),
        currentStatus: 'PRESENT',
        avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      };

      MOCK_EMPLOYEES.unshift(newEmp);

      return {
        employee: newEmp,
        credentials: {
          employeeId: generatedId,
          email: data.email,
          temporaryPassword: tempPass,
          note: 'Share these credentials securely with the employee.',
        },
      };
    }
  },

  async updateEmployee(id: string, data: Partial<Employee>): Promise<Employee> {
    try {
      const response = await apiClient.put(`/employees/${id}`, data);
      return response.data.data;
    } catch (error: any) {
      const index = MOCK_EMPLOYEES.findIndex(e => e.id === id || e.employeeId === id);
      if (index !== -1) {
        MOCK_EMPLOYEES[index] = { ...MOCK_EMPLOYEES[index], ...data };
        return MOCK_EMPLOYEES[index];
      }
      throw error;
    }
  },

  async uploadAvatar(id: string, file: File): Promise<{ avatarUrl: string }> {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const response = await apiClient.post(`/employees/${id}/avatar`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error: any) {
      // Mock object URL for preview
      const previewUrl = URL.createObjectURL(file);
      const index = MOCK_EMPLOYEES.findIndex(e => e.id === id || e.employeeId === id);
      if (index !== -1) {
        MOCK_EMPLOYEES[index].avatarUrl = previewUrl;
      }
      return { avatarUrl: previewUrl };
    }
  },
};
