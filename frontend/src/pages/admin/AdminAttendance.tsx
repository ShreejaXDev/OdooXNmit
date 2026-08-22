import React, { useState, useEffect } from 'react';
import {
  CalendarCheck2,
  Search,
  Filter,
  UserCheck,
  UserX,
  Clock,
  Plane,
  Download,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Avatar } from '../../components/common/Avatar';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { attendanceService } from '../../services/attendanceService';
import { AttendanceRecord, AttendanceSummary } from '../../types';
import { DEPARTMENTS } from '../../utils/constants';
import { formatDate, formatTime } from '../../utils/formatters';

export const AdminAttendance: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [dateFilter, setDateFilter] = useState<string>(new Date().toISOString().split('T')[0]);
  const [deptFilter, setDeptFilter] = useState<string>('All Departments');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchAttendance = async () => {
    setIsLoading(true);
    try {
      const res = await attendanceService.getAllAttendance({
        date: dateFilter || undefined,
        department: deptFilter !== 'All Departments' ? deptFilter : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        search: searchQuery || undefined,
      });
      setRecords(res.records);
      setSummary(res.summary);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [dateFilter, deptFilter, statusFilter]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchAttendance();
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Attendance & Time Tracking"
        subtitle="Monitor daily attendance punches, working hours, and time-off occurrences for all staff."
      />

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Present</span>
            <p className="text-xl font-black text-slate-900">{summary?.daysPresent || 0}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Absent</span>
            <p className="text-xl font-black text-slate-900">{summary?.daysAbsent || 0}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5 -rotate-45" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">On Leave</span>
            <p className="text-xl font-black text-slate-900">{summary?.leaveDays || 0}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Half Day</span>
            <p className="text-xl font-black text-slate-900">{summary?.halfDays || 0}</p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search employee by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm placeholder:text-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
          />

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="LEAVE">Leave</option>
            <option value="ABSENT">Absent</option>
            <option value="HALF_DAY">Half Day</option>
          </select>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : records.length === 0 ? (
          <EmptyState
            title="No attendance records found"
            description="No attendance entries found for the selected date and filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold">Employee</th>
                  <th className="p-4 font-bold">Date</th>
                  <th className="p-4 font-bold">Check In</th>
                  <th className="p-4 font-bold">Check Out</th>
                  <th className="p-4 font-bold">Work Hours</th>
                  <th className="p-4 font-bold">Extra Hours</th>
                  <th className="p-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={rec.employee?.avatarUrl}
                          name={rec.employee?.fullName}
                          size="sm"
                          status={rec.status}
                          showStatusIndicator
                        />
                        <div>
                          <p className="font-bold text-slate-900">{rec.employee?.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{rec.employee?.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600">{formatDate(rec.date)}</td>
                    <td className="p-4 font-mono font-medium text-slate-700">
                      {rec.checkInTime ? formatTime(rec.checkInTime) : '-'}
                    </td>
                    <td className="p-4 font-mono font-medium text-slate-700">
                      {rec.checkOutTime ? formatTime(rec.checkOutTime) : '-'}
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-800">
                      {rec.workDurationFormatted || (rec.workHours ? `${rec.workHours.toFixed(1)} hrs` : '-')}
                    </td>
                    <td className="p-4 font-mono text-emerald-600 font-bold">
                      {rec.extraHours && rec.extraHours > 0 ? `+${rec.extraHours.toFixed(1)} hrs` : '-'}
                    </td>
                    <td className="p-4">
                      <StatusIndicator status={rec.status} showLabel />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
