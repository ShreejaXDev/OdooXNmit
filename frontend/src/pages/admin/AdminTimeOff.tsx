import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Paperclip,
  Search,
  Filter,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { ApproveLeaveModal } from '../../components/admin/ApproveLeaveModal';
import { leaveService } from '../../services/leaveService';
import { LeaveRequest, LeaveStatus } from '../../types';
import { formatDate } from '../../utils/formatters';
import { DEPARTMENTS } from '../../utils/constants';

export const AdminTimeOff: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');

  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');

  const fetchLeaves = async () => {
    setIsLoading(true);
    try {
      const res = await leaveService.getAllRequests({
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
        department: selectedDept !== 'All Departments' ? selectedDept : undefined,
      });
      setLeaves(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [selectedStatus, selectedDept]);

  const openActionModal = (leave: LeaveRequest, action: 'approve' | 'reject') => {
    setSelectedLeave(leave);
    setActionType(action);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Time-Off & Leave Management"
        subtitle="Review employee leave requests, approve time off, and record administrative remarks."
      />

      {/* Filter bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {['All', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                selectedStatus === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'All' ? 'All Requests' : st}
            </button>
          ))}
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Leave Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState
            title="No leave requests found"
            description="No leave requests matching your current status filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold">Employee</th>
                  <th className="p-4 font-bold">Time-Off Type</th>
                  <th className="p-4 font-bold">Dates Requested</th>
                  <th className="p-4 font-bold">Days</th>
                  <th className="p-4 font-bold">Reason</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={leave.employee?.avatarUrl}
                          name={leave.employee?.fullName}
                          size="sm"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{leave.employee?.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{leave.employee?.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">
                      {leave.leaveType.replace(/_/g, ' ')}
                    </td>
                    <td className="p-4 text-slate-600 font-medium">
                      {formatDate(leave.startDate)} &rarr; {formatDate(leave.endDate)}
                    </td>
                    <td className="p-4 font-bold text-slate-900">{leave.daysCount}</td>
                    <td className="p-4 text-slate-600 max-w-xs truncate" title={leave.reason}>
                      {leave.reason}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          leave.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : leave.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {leave.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {leave.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => openActionModal(leave, 'approve')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openActionModal(leave, 'reject')}
                            className="text-rose-600 border-rose-200 hover:bg-rose-50"
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          {leave.adminComments ? `"${leave.adminComments}"` : 'Reviewed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approve / Reject Action Modal */}
      <ApproveLeaveModal
        isOpen={!!selectedLeave}
        onClose={() => setSelectedLeave(null)}
        leave={selectedLeave}
        actionType={actionType}
        onSuccess={() => fetchLeaves()}
      />
    </div>
  );
};
