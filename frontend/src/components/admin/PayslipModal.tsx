import React, { useRef } from 'react';
import { Printer, Download, Building2, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Payslip } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface PayslipModalProps {
  isOpen: boolean;
  onClose: () => void;
  payslip: Payslip | null;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({
  isOpen,
  onClose,
  payslip,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!payslip) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Employee Payslip Statement"
      subtitle={`Monthly salary slip for ${payslip.month} ${payslip.year}`}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Printable Payslip Card */}
        <div
          ref={printRef}
          className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-6 print:border-none print:shadow-none"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white font-black text-lg">
                D
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 leading-none">Dayflow Technologies Inc.</h3>
                <p className="text-xs text-slate-500 mt-0.5">Enterprise Human Resource Management</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md">
                Payslip: {payslip.month} {payslip.year}
              </span>
              <p className="text-[11px] text-slate-400 mt-1">Generated on {formatDate(payslip.generatedDate)}</p>
            </div>
          </div>

          {/* Employee & Attendance Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px]">Employee Name</span>
              <p className="font-bold text-slate-900 mt-0.5">{payslip.employeeName}</p>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px]">Department & Role</span>
              <p className="font-medium text-slate-800 mt-0.5">{payslip.department} &bull; {payslip.designation}</p>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px]">Working Days</span>
              <p className="font-medium text-slate-800 mt-0.5">{payslip.workingDays} Days</p>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px]">Days Present</span>
              <p className="font-medium text-emerald-700 mt-0.5 font-bold">{payslip.presentDays} Days</p>
            </div>
          </div>

          {/* Two-Column Earnings & Deductions Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Earnings */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-emerald-50 px-4 py-2.5 border-b border-emerald-100 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900 uppercase">Earnings</span>
                <span className="text-xs font-bold text-emerald-800">Amount</span>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {payslip.earnings.map((item, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="font-mono font-medium text-slate-900">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
              <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex items-center justify-between font-bold text-xs">
                <span className="text-slate-800">Gross Earnings</span>
                <span className="font-mono text-emerald-700">{formatCurrency(payslip.grossEarnings)}</span>
              </div>
            </div>

            {/* Deductions */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-rose-50 px-4 py-2.5 border-b border-rose-100 flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900 uppercase">Deductions</span>
                <span className="text-xs font-bold text-rose-800">Amount</span>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {payslip.deductions.map((item, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="font-mono font-medium text-slate-900">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
              <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex items-center justify-between font-bold text-xs">
                <span className="text-slate-800">Total Deductions</span>
                <span className="font-mono text-rose-600">-{formatCurrency(payslip.totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Net Pay Highlight Bar */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-600 text-white flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs uppercase font-bold text-emerald-100 tracking-wider">Total Net Take-Home Pay</span>
              <p className="text-xs text-emerald-100/90 mt-0.5">Disbursed directly to primary registered bank account</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono tracking-tight">{formatCurrency(payslip.netPay)}</span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-400">
            Official digitally signed payroll document &bull; Dayflow HRMS
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={handlePrint}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              Print / Save PDF
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
