import { apiClient } from './api';
import { SalaryStructure, SalaryComponent, Payslip } from '../types';
import { MOCK_SALARY_STRUCTURE } from './mockData';

export const payrollService = {
  async getMySalary(): Promise<SalaryStructure> {
    try {
      const response = await apiClient.get('/payroll/my-salary');
      return response.data.data;
    } catch (error: any) {
      return MOCK_SALARY_STRUCTURE;
    }
  },

  async getAllPayroll(): Promise<SalaryStructure[]> {
    try {
      const response = await apiClient.get('/payroll/all');
      return response.data.data;
    } catch (error: any) {
      return [
        MOCK_SALARY_STRUCTURE,
        {
          employeeId: 'emp-2',
          employeeName: 'Jane Smith',
          department: 'Design',
          designation: 'Lead UI/UX Designer',
          baseWage: 80000,
          ctc: 960000,
          grossWage: 80000,
          netTakeHome: 73200,
          totalDeductions: 6800,
          components: MOCK_SALARY_STRUCTURE.components,
        },
        {
          employeeId: 'emp-3',
          employeeName: 'Michael Chen',
          department: 'Engineering',
          designation: 'Backend Architect',
          baseWage: 95000,
          ctc: 1140000,
          grossWage: 95000,
          netTakeHome: 87000,
          totalDeductions: 8000,
          components: MOCK_SALARY_STRUCTURE.components,
        },
        {
          employeeId: 'emp-4',
          employeeName: 'Priya Patel',
          department: 'Marketing',
          designation: 'Senior Marketing Specialist',
          baseWage: 65000,
          ctc: 780000,
          grossWage: 65000,
          netTakeHome: 59500,
          totalDeductions: 5500,
          components: MOCK_SALARY_STRUCTURE.components,
        },
        {
          employeeId: 'emp-5',
          employeeName: 'Alex Morgan',
          department: 'Finance',
          designation: 'Finance Specialist',
          baseWage: 70000,
          ctc: 840000,
          grossWage: 70000,
          netTakeHome: 64000,
          totalDeductions: 6000,
          components: MOCK_SALARY_STRUCTURE.components,
        },
      ];
    }
  },

  async getEmployeeSalary(id: string): Promise<SalaryStructure> {
    try {
      const response = await apiClient.get(`/payroll/employee/${id}`);
      return response.data.data;
    } catch (error: any) {
      return {
        ...MOCK_SALARY_STRUCTURE,
        employeeId: id,
      };
    }
  },

  async updateSalary(id: string, data: { baseWage: number; components: SalaryComponent[] }): Promise<SalaryStructure> {
    try {
      const response = await apiClient.put(`/payroll/employee/${id}`, data);
      return response.data.data;
    } catch (error: any) {
      // Calculate earnings & deductions in mock
      const wage = Number(data.baseWage);
      let gross = wage;
      let totalDeductions = 0;

      const evaluated = data.components.map(comp => {
        let amt = 0;
        if (comp.calculationType === 'PERCENTAGE') {
          const basisVal = comp.calculationBasis === 'Wage' ? wage : (wage * 0.5);
          amt = (basisVal * comp.value) / 100;
        } else {
          amt = Number(comp.value);
        }
        if (comp.type === 'DEDUCTION') {
          totalDeductions += amt;
        }
        return { ...comp, calculatedAmount: amt };
      });

      return {
        employeeId: id,
        baseWage: wage,
        ctc: wage * 12,
        grossWage: gross,
        totalDeductions,
        netTakeHome: gross - totalDeductions,
        components: evaluated,
      };
    }
  },

  async generatePayslip(employeeId: string, month: string, year: number): Promise<Payslip> {
    try {
      const response = await apiClient.post('/payroll/generate-payslip', { employeeId, month, year });
      return response.data.data;
    } catch (error: any) {
      return {
        id: `pay-${Date.now()}`,
        employeeId,
        employeeName: 'John Doe',
        department: 'Engineering',
        designation: 'Senior Frontend Engineer',
        month,
        year,
        workingDays: 22,
        presentDays: 20,
        leaveDays: 2,
        baseWage: 75000,
        grossEarnings: 75000,
        totalDeductions: 6500,
        netPay: 68500,
        earnings: [
          { name: 'Basic Salary', amount: 37500 },
          { name: 'House Rent Allowance (HRA)', amount: 18750 },
          { name: 'Standard Allowance', amount: 12750 },
          { name: 'Performance Bonus', amount: 6000 },
        ],
        deductions: [
          { name: 'Provident Fund (PF)', amount: 4500 },
          { name: 'Professional Tax', amount: 2000 },
        ],
        generatedDate: new Date().toISOString(),
      };
    }
  },
};
