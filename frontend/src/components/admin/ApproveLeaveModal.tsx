import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { LeaveRequest } from '../../types';
import { leaveService } from '../../services/leaveService';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

interface ApproveLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  leave: LeaveRequest | null;
  actionType: 'approve' | 'reject';
  onSuccess: () => void;
}

export const ApproveLeaveModal: React.FC<ApproveLeaveModalProps> = ({
  isOpen,
  onClose,
  leave,
  actionType,
  onSuccess,
}) => {
  const { success, error } = useToast();
  const [comments, setComments] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!leave) return null;

  const isApprove = actionType === 'approve';

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isApprove) {
        await leaveService.approveRequest(leave.id, comments.trim() || 'Approved by HR');
        success(`Leave request for ${leave.employee?.fullName || 'Employee'} has been approved.`);
      } else {
        await leaveService.rejectRequest(leave.id, comments.trim() || 'Request declined.');
        success(`Leave request for ${leave.employee?.fullName || 'Employee'} has been rejected.`);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update leave request.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isApprove ? 'Approve Time-Off Request' : 'Reject Time-Off Request'}
      subtitle={`Reviewing request from ${leave.employee?.fullName || 'Employee'}`}
      maxWidth="md"
    >
      <form onSubmit={handleAction} className="space-y-4">
        {/* Summary Details */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Employee:</span>
            <span className="font-semibold text-slate-800">{leave.employee?.fullName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Duration:</span>
            <span className="font-semibold text-slate-800">
              {formatDate(leave.startDate)} &rarr; {formatDate(leave.endDate)} ({leave.daysCount} days)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Reason:</span>
            <span className="font-medium text-slate-800 text-right max-w-[200px] truncate">{leave.reason}</span>
          </div>
        </div>

        {/* Comment field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700">
            {isApprove ? 'Approval Notes (Optional)' : 'Rejection Reason / Comments *'}
          </label>
          <textarea
            rows={3}
            required={!isApprove}
            placeholder={isApprove ? 'e.g. Approved. Enjoy your time off!' : 'e.g. Clashing with quarterly audit deadline...'}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-850 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 shadow-xs"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={isApprove ? 'success' : 'danger'}
            isLoading={isLoading}
            leftIcon={isApprove ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          >
            {isApprove ? 'Confirm Approval' : 'Confirm Rejection'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
