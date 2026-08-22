import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  CalendarDays,
  CreditCard,
  User,
  Clock,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Plane,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { CheckInCard } from '../../components/employee/CheckInCard';
import { LeaveRequestModal } from '../../components/employee/LeaveRequestModal';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { dashboardService } from '../../services/dashboardService';
import { DashboardEmployeeData } from '../../types';
import { formatDate, formatTime } from '../../utils/formatters';

export const EmployeeDashboard: React.FC = () => {
  const { employee, user } = useAuth();
  const [data, setData] = useState<DashboardEmployeeData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);

  const fetchDashboard = async () => {
    try {
      const res = await dashboardService.getEmployeeDashboard();
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const displayName = employee?.firstName || user?.email?.split('@')[0] || 'Employee';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Personalized Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Good Day, {displayName} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome to your Dayflow workspace &bull; {employee?.designation} ({employee?.department})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            onClick={() => setIsLeaveModalOpen(true)}
            leftIcon={<CalendarDays className="w-4 h-4" />}
          >
            Apply for Time Off (+ New)
          </Button>
        </div>
      </div>

      {/* Prominent Check-In / Check-Out Interactive Shell */}
      <CheckInCard
        initialStatus={data?.todayAttendance}
        onAttendanceUpdated={() => fetchDashboard()}
      />

      {/* Monthly Attendance & Leave KPIs Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        {/* Days Present */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Days Present</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">
              {data?.monthlySummary?.daysPresent ?? 16}
            </span>
            <span className="text-xs text-slate-400">/ {data?.monthlySummary?.totalWorkingDays ?? 22} Days</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Current Month Attendance</p>
        </div>

        {/* Total Hours Worked */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Work Hours</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">
              {data?.monthlySummary?.totalWorkHours?.toFixed(1) ?? '148.5'}
            </span>
            <span className="text-xs text-slate-400">Hours</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Average: 8.2 hrs / day</p>
        </div>

        {/* Overtime Hours */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Extra / Overtime</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-brand-600">
              +{data?.monthlySummary?.totalExtraHours?.toFixed(1) ?? '8.2'}
            </span>
            <span className="text-xs text-slate-400">Hours</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Eligible for overtime credit</p>
        </div>

        {/* Leave Balance Available */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-subtle">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">PTO Balance Available</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-sky-600">
              {data?.leaveBalance?.paidTimeOff?.available ?? 16}
            </span>
            <span className="text-xs text-slate-400">Days</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Annual Paid Time Off remaining</p>
        </div>
      </div>

      {/* Leave Balances Grid & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leave Balances Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Leave Balance Quotas</h3>
            <Link to="/employee/time-off" className="text-xs font-semibold text-brand-600 hover:underline">
              Manage &rarr;
            </Link>
          </div>

          <div className="space-y-4 text-xs">
            {/* Paid Time Off */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between font-bold">
                <span className="text-slate-800">Paid Time Off (PTO)</span>
                <span className="text-brand-700">
                  {data?.leaveBalance?.paidTimeOff?.available ?? 16} / {data?.leaveBalance?.paidTimeOff?.total ?? 18} Days
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-brand-600 h-full rounded-full"
                  style={{ width: `${((data?.leaveBalance?.paidTimeOff?.available ?? 16) / 18) * 100}%` }}
                />
              </div>
            </div>

            {/* Sick Leave */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between font-bold">
                <span className="text-slate-800">Sick & Medical Leave</span>
                <span className="text-sky-700">
                  {data?.leaveBalance?.sickTimeOff?.available ?? 11} / {data?.leaveBalance?.sickTimeOff?.total ?? 12} Days
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-sky-600 h-full rounded-full"
                  style={{ width: `${((data?.leaveBalance?.sickTimeOff?.available ?? 11) / 12) * 100}%` }}
                />
              </div>
            </div>

            {/* Unpaid Leave */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between font-bold">
              <span className="text-slate-800">Unpaid Leave Used</span>
              <span className="text-slate-600">{data?.leaveBalance?.unpaidLeave?.used ?? 0} Days</span>
            </div>
          </div>
        </div>

        {/* Recent Leave Requests History */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Your Recent Time-Off Requests</h3>
            <Link to="/employee/time-off" className="text-xs font-semibold text-brand-600 hover:underline">
              View All &rarr;
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : data?.recentLeaves && data.recentLeaves.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {data.recentLeaves.map((leave) => (
                <div key={leave.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {leave.leaveType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        ({leave.daysCount} {leave.daysCount === 1 ? 'day' : 'days'})
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDate(leave.startDate)} &rarr; {formatDate(leave.endDate)}
                    </p>
                    {leave.adminComments && (
                      <p className="text-[11px] text-slate-400 italic mt-0.5">
                        HR Note: "{leave.adminComments}"
                      </p>
                    )}
                  </div>

                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      leave.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : leave.status === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {leave.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              No recent leave requests on record.
            </div>
          )}
        </div>
      </div>

      {/* Leave Application Modal */}
      <LeaveRequestModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        onSuccess={() => fetchDashboard()}
      />
    </div>
  );
};
