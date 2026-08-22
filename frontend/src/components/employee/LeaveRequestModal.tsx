import React, { useState } from 'react';
import { CalendarPlus, Upload, Paperclip, AlertCircle, Info } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { LeaveType } from '../../types';
import { leaveService } from '../../services/leaveService';
import { useToast } from '../../context/ToastContext';
import { calculateDaysBetween } from '../../utils/formatters';

interface LeaveRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const LeaveRequestModal: React.FC<LeaveRequestModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { success, error } = useToast();

  const [leaveType, setLeaveType] = useState<LeaveType>('PAID_TIME_OFF');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const daysCount = calculateDaysBetween(startDate, endDate);

  const handleClose = () => {
    setLeaveType('PAID_TIME_OFF');
    setStartDate('');
    setEndDate('');
    setReason('');
    setAttachment(null);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachment(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      error('Please select both start and end dates.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      error('End date cannot be prior to start date.');
      return;
    }
    if (!reason.trim()) {
      error('Please provide a reason for the leave request.');
      return;
    }

    setIsLoading(true);
    try {
      await leaveService.createRequest({
        leaveType,
        startDate,
        endDate,
        reason: reason.trim(),
        attachment: attachment || undefined,
      });

      success('Leave request submitted successfully. Pending HR review.');
      onSuccess();
      handleClose();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to submit leave request.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Apply for Time Off / Leave"
      subtitle="Submit your time-off request for HR approval"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Leave Type Select */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Time-Off Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'PAID_TIME_OFF', label: 'Paid Time Off' },
              { id: 'SICK_LEAVE', label: 'Sick Leave' },
              { id: 'UNPAID_LEAVE', label: 'Unpaid Leave' },
            ].map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setLeaveType(type.id as LeaveType)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all text-center ${
                  leaveType === type.id
                    ? 'border-brand-500 bg-brand-50/70 text-brand-800 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date Ranges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            required
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {/* Days count summary badge */}
        {startDate && endDate && daysCount > 0 && (
          <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-200/80 flex items-center justify-between text-xs text-brand-800">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-brand-600" />
              <span>Requested Duration:</span>
            </div>
            <span className="font-bold text-sm bg-brand-600 text-white px-2 py-0.5 rounded-lg">
              {daysCount} {daysCount === 1 ? 'Day' : 'Days'}
            </span>
          </div>
        )}

        {/* Reason / Remarks */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Reason / Remarks <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            required
            placeholder="Briefly state the reason for your time-off request..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-850 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 shadow-xs"
          />
        </div>

        {/* Sick Leave Document Attachment */}
        {leaveType === 'SICK_LEAVE' && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Supporting Medical Document (Optional)
            </label>
            <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50/60 hover:bg-slate-50 transition-colors relative cursor-pointer">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center justify-center gap-1.5">
                <Paperclip className="w-5 h-5 text-slate-400" />
                {attachment ? (
                  <span className="text-xs font-semibold text-brand-700">{attachment.name}</span>
                ) : (
                  <>
                    <span className="text-xs font-medium text-slate-600">
                      Upload Medical Certificate or Doctor's Note
                    </span>
                    <span className="text-[10px] text-slate-400">PDF, PNG, JPG up to 10MB</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            leftIcon={<CalendarPlus className="w-4 h-4" />}
          >
            Submit Request
          </Button>
        </div>
      </form>
    </Modal>
  );
};
