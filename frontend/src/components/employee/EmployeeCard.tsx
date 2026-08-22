import React from 'react';
import { Mail, Phone, Building2, Briefcase } from 'lucide-react';
import { Employee } from '../../types';
import { Avatar } from '../common/Avatar';
import { StatusIndicator } from '../common/StatusIndicator';

interface EmployeeCardProps {
  employee: Employee;
  onClick: (employee: Employee) => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, onClick }) => {
  return (
    <div
      onClick={() => onClick(employee)}
      className="group relative bg-white rounded-2xl border border-slate-200/90 hover:border-brand-400/80 p-5 shadow-subtle hover:shadow-elevated transition-all duration-200 cursor-pointer flex flex-col justify-between"
    >
      {/* Top row: Status Indicator */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
          {employee.employeeId}
        </span>
        <StatusIndicator status={employee.currentStatus} showLabel />
      </div>

      {/* Main info */}
      <div className="flex items-center gap-3.5 mb-4">
        <Avatar
          src={employee.avatarUrl}
          name={employee.fullName}
          size="lg"
          status={employee.currentStatus}
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors truncate">
            {employee.fullName}
          </h3>
          <p className="text-xs font-medium text-slate-600 truncate flex items-center gap-1.5 mt-0.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {employee.designation}
          </p>
          <p className="text-xs text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {employee.department}
          </p>
        </div>
      </div>

      {/* Contact & Footer */}
      <div className="pt-3 border-t border-slate-100 flex flex-col gap-1 text-xs text-slate-500">
        <div className="flex items-center gap-2 truncate text-slate-600">
          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{employee.email}</span>
        </div>
        {employee.phone && (
          <div className="flex items-center gap-2 truncate text-slate-600">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{employee.phone}</span>
          </div>
        )}
      </div>

      {/* Hover action hint */}
      <div className="mt-3 pt-2 text-right">
        <span className="text-[11px] font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
          View Profile &rarr;
        </span>
      </div>
    </div>
  );
};
