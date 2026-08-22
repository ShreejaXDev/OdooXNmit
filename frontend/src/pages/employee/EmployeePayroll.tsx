import React, { useState, useEffect } from 'react';
import { CreditCard, FileText, Printer, ShieldCheck, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { PayslipModal } from '../../components/admin/PayslipModal';
import { payrollService } from '../../services/payrollService';
import { SalaryStructure, Payslip } from '../../types';
import { formatCurrency } from '../../utils/formatters';

export const EmployeePayroll: React.FC = () => {
  const { employee } = useAuth();
  const [salary, setSalary] = useState<SalaryStructure | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [generatedPayslip, setGeneratedPayslip] = useState<Payslip | null>(null);
  const [isPayslipOpen, setIsPayslipOpen] = useState<boolean>(false);

  const fetchSalary = async () => {
    setIsLoading(true);
    try {
      const res = await payrollService.getMySalary();
      setSalary(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSalary();
  }, []);

  const handleViewPayslip = async () => {
    if (!employee) return;
    try {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const currentMonth = months[new Date().getMonth()];
      const currentYear = new Date().getFullYear();

      const slip = await payrollService.generatePayslip(employee.id, currentMonth, currentYear);
      slip.employeeName = employee.fullName;
      slip.department = employee.department;
      slip.designation = employee.designation;
      setGeneratedPayslip(slip);
      setIsPayslipOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const earnings = salary?.components?.filter((c) => c.type === 'EARNING') || [];
  const deductions = salary?.components?.filter((c) => c.type === 'DEDUCTION') || [];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="My Salary & Compensation Statement"
        subtitle="Review your monthly wage breakdown, earnings, statutory deductions, and latest payslip."
        actions={
          <Button
            variant="primary"
            onClick={handleViewPayslip}
            leftIcon={<FileText className="w-4 h-4" />}
          >
            View / Print Latest Payslip
          </Button>
        }
      />

      {/* Salary Highlight Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Monthly Gross Salary</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">
              {formatCurrency(salary?.grossWage || salary?.baseWage || 75000)}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Fixed CTC component before deductions</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Net Take-Home Pay</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">
              {formatCurrency(salary?.netTakeHome || 68500)}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Disbursed directly into your bank account</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Annual Cost to Company</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">
              {formatCurrency(salary?.ctc || 900000)}
            </span>
            <span className="text-xs text-slate-400">/ Year</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Total annual CTC package structure</p>
        </div>
      </div>

      {/* Itemized Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Earnings Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
          <div className="p-4 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-emerald-950 uppercase">Earnings Components</h3>
            <span className="text-xs font-bold text-emerald-800">Monthly Amount</span>
          </div>

          <div className="divide-y divide-slate-100 p-2">
            {earnings.length > 0 ? (
              earnings.map((c, i) => (
                <div key={i} className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{c.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {c.calculationType === 'PERCENTAGE'
                        ? `${c.value}% of ${c.calculationBasis}`
                        : 'Fixed Component'}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">
                    {formatCurrency(c.calculatedAmount || (c.value * 750))}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">Loading components...</div>
            )}
          </div>
        </div>

        {/* Deductions Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
          <div className="p-4 bg-rose-50/70 border-b border-rose-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-rose-950 uppercase">Statutory Deductions</h3>
            <span className="text-xs font-bold text-rose-800">Monthly Amount</span>
          </div>

          <div className="divide-y divide-slate-100 p-2">
            {deductions.length > 0 ? (
              deductions.map((c, i) => (
                <div key={i} className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{c.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {c.calculationType === 'PERCENTAGE'
                        ? `${c.value}% of ${c.calculationBasis}`
                        : 'Fixed Statutory'}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-rose-600">
                    -{formatCurrency(c.calculatedAmount || c.value)}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">No active deductions.</div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center gap-2.5">
        <Info className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Salary calculations and formula structures are configured and managed directly by Human Resources & Payroll.
        </span>
      </div>

      {/* Payslip Modal */}
      <PayslipModal
        isOpen={isPayslipOpen}
        onClose={() => setIsPayslipOpen(false)}
        payslip={generatedPayslip}
      />
    </div>
  );
};
