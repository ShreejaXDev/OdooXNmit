import React, { useState, useEffect } from 'react';
import { CalendarCheck2, UserCheck, UserX, Clock, Plane, Filter } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { CheckInCard } from '../../components/employee/CheckInCard';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { attendanceService } from '../../services/attendanceService';
import { AttendanceRecord, AttendanceSummary, TodayAttendanceStatus } from '../../types';
import { formatDate, formatTime } from '../../utils/formatters';

export const EmployeeAttendance: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [todayStatus, setTodayStatus] = useState<TodayAttendanceStatus | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  const fetchAttendance = async () => {
    setIsLoading(true);
    try {
      const [histRes, todayRes] = await Promise.all([
        attendanceService.getMyHistory(),
        attendanceService.getTodayStatus(),
      ]);
      setRecords(histRes.records);
      setSummary(histRes.summary);
      setTodayStatus(todayRes);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const filteredRecords = selectedStatus === 'All'
    ? records
    : records.filter((r) => r.status === selectedStatus);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="My Attendance & Log History"
        subtitle="View your daily check-in logs, total working hours, and monthly attendance performance."
      />

      {/* Prominent CheckIn/Out Hero */}
      <CheckInCard
        initialStatus={todayStatus}
        onAttendanceUpdated={() => fetchAttendance()}
      />

      {/* Personal Attendance Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Days Present</span>
            <p className="text-xl font-black text-slate-900">{summary?.daysPresent || 0}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Days Absent</span>
            <p className="text-xl font-black text-slate-900">{summary?.daysAbsent || 0}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5 -rotate-45" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Leave Days</span>
            <p className="text-xl font-black text-slate-900">{summary?.leaveDays || 0}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Work Hours</span>
            <p className="text-xl font-black text-slate-900">{summary?.totalWorkHours?.toFixed(1) || '0'} hrs</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Attendance Log History</h3>
        <div className="flex items-center gap-2">
          {['All', 'PRESENT', 'LEAVE', 'ABSENT'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors ${
                selectedStatus === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'All' ? 'All Records' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : filteredRecords.length === 0 ? (
          <EmptyState title="No attendance records found for this filter" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold">Date</th>
                  <th className="p-4 font-bold">Check In Time</th>
                  <th className="p-4 font-bold">Check Out Time</th>
                  <th className="p-4 font-bold">Work Duration</th>
                  <th className="p-4 font-bold">Extra Hours</th>
                  <th className="p-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-bold text-slate-900">{formatDate(rec.date)}</td>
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
