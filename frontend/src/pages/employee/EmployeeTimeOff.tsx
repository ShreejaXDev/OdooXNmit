import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Paperclip,
  Sparkles,
  Info,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { LeaveRequestModal } from '../../components/employee/LeaveRequestModal';
import { leaveService } from '../../services/leaveService';
import { LeaveRequest, LeaveBalance } from '../../types';
import { formatDate } from '../../utils/formatters';

export const EmployeeTimeOff: React.FC = () => {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [balance, setBalance] = useState<LeaveBalance | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchLeaveData = async () => {
    setIsLoading(true);
    try {
      const [reqs, bal] = await Promise.all([
        leaveService.getMyRequests(),
        leaveService.getBalance(),
      ]);
      setRequests(reqs);
      setBalance(bal);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Time Off & Leaves"
        subtitle="Check remaining leave balances, apply for paid or medical time off, and track request status."
        actions={
          <Button
            variant="primary"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            + New Time-Off Request
          </Button>
        }
      />

      {/* Leave Balance Quotas Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Paid Time Off */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Paid Time Off (PTO)</h3>
              <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                Available
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-brand-600">
                {balance?.paidTimeOff?.available ?? 16}
              </span>
              <span className="text-xs text-slate-400">/ {balance?.paidTimeOff?.total ?? 18} Total Days</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Used: <strong>{balance?.paidTimeOff?.used ?? 2} days</strong> this calendar year
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-brand-600 h-full rounded-full"
                style={{ width: `${((balance?.paidTimeOff?.available ?? 16) / 18) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sick Leave */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Sick & Medical Leave</h3>
              <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded">
                Available
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-sky-600">
                {balance?.sickTimeOff?.available ?? 11}
              </span>
              <span className="text-xs text-slate-400">/ {balance?.sickTimeOff?.total ?? 12} Total Days</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Used: <strong>{balance?.sickTimeOff?.used ?? 1} day</strong> with medical proof
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-sky-600 h-full rounded-full"
                style={{ width: `${((balance?.sickTimeOff?.available ?? 11) / 12) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Unpaid Leave */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Unpaid Leave</h3>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                Usage
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800">
                {balance?.unpaidLeave?.used ?? 0}
              </span>
              <span className="text-xs text-slate-400">Days Taken</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Requires managerial approval for days without salary credit
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <span className="text-[11px] text-slate-400 font-medium">Standard HR Policy Applied</span>
          </div>
        </div>
      </div>

      {/* Requests History List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Your Leave Application History</h3>
            <p className="text-xs text-slate-500 mt-0.5">Track status of your submitted time-off requests</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No leave requests submitted yet"
            description="When you apply for Paid Time Off or Sick Leave, your applications will appear here."
            actionText="+ Apply for Leave"
            onAction={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {requests.map((leave) => (
              <div key={leave.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {leave.leaveType.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {leave.daysCount} {leave.daysCount === 1 ? 'Day' : 'Days'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    {formatDate(leave.startDate)} &rarr; {formatDate(leave.endDate)}
                  </p>
                  <p className="text-xs text-slate-500 italic">"{leave.reason}"</p>
                  {leave.adminComments && (
                    <div className="mt-1 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      <strong className="text-slate-900">HR Feedback:</strong> {leave.adminComments}
                    </div>
                  )}
                </div>

                <div className="self-start sm:self-center shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      leave.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : leave.status === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {leave.status === 'APPROVED' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {leave.status === 'REJECTED' && <XCircle className="w-3.5 h-3.5" />}
                    {leave.status === 'PENDING' && <Clock className="w-3.5 h-3.5" />}
                    <span>{leave.status}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Leave Modal */}
      <LeaveRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchLeaveData()}
      />
    </div>
  );
};
