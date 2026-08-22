import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  CalendarCheck2,
  Plane,
  AlertTriangle,
  Clock,
  UserPlus,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { Avatar } from '../../components/common/Avatar';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { CreateEmployeeModal } from '../../components/admin/CreateEmployeeModal';
import { ApproveLeaveModal } from '../../components/admin/ApproveLeaveModal';
import { dashboardService } from '../../services/dashboardService';
import { DashboardAdminData, LeaveRequest } from '../../types';
import { formatDate } from '../../utils/formatters';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardAdminData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [leaveActionType, setLeaveActionType] = useState<'approve' | 'reject'>('approve');

  const fetchDashboardData = async () => {
    try {
      const res = await dashboardService.getAdminDashboard();
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const openLeaveModal = (leave: LeaveRequest, action: 'approve' | 'reject') => {
    setSelectedLeave(leave);
    setLeaveActionType(action);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Header */}
      <PageHeader
        title="Admin Overview & Operations"
        subtitle="Manage employees, track real-time attendance, review time-off applications, and configure payroll."
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Add New Employee
            </Button>
          </div>
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Workforce */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Workforce</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {isLoading ? (
              <Skeleton className="w-16 h-8" />
            ) : (
              <span className="text-3xl font-black text-slate-900">{data?.totalEmployees || 0}</span>
            )}
            <span className="text-xs font-semibold text-slate-500">Active Staff</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Attendance Rate:</span>
            <span className="font-bold text-emerald-600 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {data?.attendanceRate || 85}%
            </span>
          </div>
        </div>

        {/* Present Today */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Present Today</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {isLoading ? (
              <Skeleton className="w-16 h-8" />
            ) : (
              <span className="text-3xl font-black text-emerald-600">{data?.presentToday || 0}</span>
            )}
            <span className="text-xs text-slate-400">Checked In</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>In Office / Remote</span>
            <span className="font-bold text-emerald-700">Online</span>
          </div>
        </div>

        {/* On Leave Today */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">On Time Off</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Plane className="w-5 h-5 -rotate-45" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {isLoading ? (
              <Skeleton className="w-16 h-8" />
            ) : (
              <span className="text-3xl font-black text-sky-600">{data?.onLeaveToday || 0}</span>
            )}
            <span className="text-xs text-slate-400">Approved Leave</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>PTO & Sick Leave</span>
            <span className="font-bold text-sky-700">Scheduled</span>
          </div>
        </div>

        {/* Pending Leave Requests */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Approvals</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {isLoading ? (
              <Skeleton className="w-16 h-8" />
            ) : (
              <span className="text-3xl font-black text-amber-600">{data?.pendingLeaveRequests || 0}</span>
            )}
            <span className="text-xs text-slate-400">Requests</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Awaiting Review</span>
            <Link to="/admin/time-off" className="font-bold text-brand-600 hover:underline">
              Review Now &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid: Pending Leave Review + Live Employee Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Requests Column (2 Cols on Large) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Time-Off Applications</h2>
              <p className="text-xs text-slate-500 mt-0.5">Quickly approve or reject pending employee leave requests</p>
            </div>
            <Link
              to="/admin/time-off"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              View All Leaves &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : data?.recentLeaves && data.recentLeaves.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {data.recentLeaves.map((leave) => (
                  <div key={leave.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-start gap-3.5">
                      <Avatar
                        src={leave.employee?.avatarUrl}
                        name={leave.employee?.fullName}
                        size="md"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{leave.employee?.fullName}</h4>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {leave.employee?.department}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          <strong className="text-slate-800">{leave.leaveType.replace(/_/g, ' ')}</strong> &bull;{' '}
                          {formatDate(leave.startDate)} &rarr; {formatDate(leave.endDate)} ({leave.daysCount} days)
                        </p>
                        <p className="text-xs text-slate-500 italic mt-0.5">"{leave.reason}"</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {leave.status === 'PENDING' ? (
                        <>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => openLeaveModal(leave, 'approve')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openLeaveModal(leave, 'reject')}
                            className="text-rose-600 hover:bg-rose-50 border-rose-200"
                          >
                            Reject
                          </Button>
                        </>
                      ) : (
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            leave.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {leave.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                No recent leave requests submitted.
              </div>
            )}
          </div>
        </div>

        {/* Live Employee Status Snapshot */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Workforce Status</h2>
              <p className="text-xs text-slate-500 mt-0.5">Real-time attendance indicators</p>
            </div>
            <Link
              to="/admin/employees"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              All &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle p-4 space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : data?.recentEmployees && data.recentEmployees.length > 0 ? (
              <div className="space-y-2.5">
                {data.recentEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    onClick={() => navigate(`/admin/employees/${emp.employeeId}`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        src={emp.avatarUrl}
                        name={emp.fullName}
                        size="sm"
                        status={emp.currentStatus}
                        showStatusIndicator
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{emp.fullName}</p>
                        <p className="text-[10px] text-slate-500 truncate">{emp.designation}</p>
                      </div>
                    </div>
                    <StatusIndicator status={emp.currentStatus} showLabel />
                  </div>
                ))}
              </div>
            ) : null}

            <div className="pt-2 border-t border-slate-100 text-center">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate('/admin/attendance')}
                leftIcon={<CalendarCheck2 className="w-3.5 h-3.5" />}
              >
                View Full Attendance Sheet
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateEmployeeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => fetchDashboardData()}
      />

      <ApproveLeaveModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeave(null)}
        leave={selectedLeave}
        actionType={leaveActionType}
        onSuccess={() => fetchDashboardData()}
      />
    </div>
  );
};
