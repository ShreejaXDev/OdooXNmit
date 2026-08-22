import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Settings2,
  FileText,
  DollarSign,
  TrendingUp,
  Download,
  Building2,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { SalaryConfigModal } from '../../components/admin/SalaryConfigModal';
import { PayslipModal } from '../../components/admin/PayslipModal';
import { payrollService } from '../../services/payrollService';
import { SalaryStructure, Payslip } from '../../types';
import { formatCurrency } from '../../utils/formatters';

export const AdminPayroll: React.FC = () => {
  const [payrolls, setPayrolls] = useState<SalaryStructure[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [selectedSalary, setSelectedSalary] = useState<SalaryStructure | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);

  const [generatedPayslip, setGeneratedPayslip] = useState<Payslip | null>(null);
  const [isPayslipOpen, setIsPayslipOpen] = useState<boolean>(false);

  const fetchPayroll = async () => {
    setIsLoading(true);
    try {
      const res = await payrollService.getAllPayroll();
      setPayrolls(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const handleOpenConfig = (salary: SalaryStructure) => {
    setSelectedSalary(salary);
    setIsConfigOpen(true);
  };

  const handleGenerateSlip = async (salary: SalaryStructure) => {
    try {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const currentMonth = months[new Date().getMonth()];
      const currentYear = new Date().getFullYear();

      const payslip = await payrollService.generatePayslip(salary.employeeId, currentMonth, currentYear);
      payslip.employeeName = salary.employeeName || 'Staff Member';
      payslip.department = salary.department || 'General';
      payslip.designation = salary.designation || 'Specialist';

      setGeneratedPayslip(payslip);
      setIsPayslipOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const totalMonthlyOutlay = payrolls.reduce((sum, p) => sum + (p.grossWage || p.baseWage || 0), 0);
  const totalNetDisbursement = payrolls.reduce((sum, p) => sum + (p.netTakeHome || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Payroll & Salary Architecture"
        subtitle="Configure itemized compensation structures, calculate dynamic allowances/deductions, and issue monthly payslips."
      />

      {/* Top Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Monthly Gross Outlay</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{formatCurrency(totalMonthlyOutlay)}</span>
            <span className="text-xs text-slate-400">/ Month</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Combined salary obligation before tax deductions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Net Take-Home Disbursal</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600">{formatCurrency(totalNetDisbursement)}</span>
            <span className="text-xs text-slate-400">/ Month</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Total net bank transfer amount to employee accounts</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Annual Payroll CTC</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{formatCurrency(totalMonthlyOutlay * 12)}</span>
            <span className="text-xs text-slate-400">/ Year</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Estimated yearly Cost-to-Company for active workforce</p>
        </div>
      </div>

      {/* Employee Payroll Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Employee Compensation Register</h3>
          <span className="text-xs font-semibold text-slate-500">{payrolls.length} Active Records</span>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : payrolls.length === 0 ? (
          <EmptyState title="No payroll records found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold">Employee Name</th>
                  <th className="p-4 font-bold">Department</th>
                  <th className="p-4 font-bold">Designation</th>
                  <th className="p-4 font-bold">Base Wage</th>
                  <th className="p-4 font-bold">Monthly Gross</th>
                  <th className="p-4 font-bold">Deductions</th>
                  <th className="p-4 font-bold">Net Take-Home</th>
                  <th className="p-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payrolls.map((salary) => (
                  <tr key={salary.employeeId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-bold text-slate-900">{salary.employeeName || 'Staff Member'}</td>
                    <td className="p-4 text-slate-600">{salary.department || 'Engineering'}</td>
                    <td className="p-4 text-slate-600">{salary.designation || 'Engineer'}</td>
                    <td className="p-4 font-mono font-medium text-slate-800">{formatCurrency(salary.baseWage)}</td>
                    <td className="p-4 font-mono font-bold text-slate-900">{formatCurrency(salary.grossWage || salary.baseWage)}</td>
                    <td className="p-4 font-mono text-rose-600 font-medium">-{formatCurrency(salary.totalDeductions || 0)}</td>
                    <td className="p-4 font-mono font-bold text-emerald-600">{formatCurrency(salary.netTakeHome || salary.baseWage)}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenConfig(salary)}
                          leftIcon={<Settings2 className="w-3.5 h-3.5" />}
                        >
                          Configure
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleGenerateSlip(salary)}
                          leftIcon={<FileText className="w-3.5 h-3.5" />}
                        >
                          Payslip
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Salary Configuration Modal */}
      <SalaryConfigModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        salaryData={selectedSalary}
        onSuccess={() => fetchPayroll()}
      />

      {/* Payslip Viewer Modal */}
      <PayslipModal
        isOpen={isPayslipOpen}
        onClose={() => setIsPayslipOpen(false)}
        payslip={generatedPayslip}
      />
    </div>
  );
};
