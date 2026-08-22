import React, { useState, useEffect } from 'react';
import { Clock, LogIn, LogOut, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { TodayAttendanceStatus } from '../../types';
import { Button } from '../common/Button';
import { attendanceService } from '../../services/attendanceService';
import { useToast } from '../../context/ToastContext';
import { formatTime } from '../../utils/formatters';

interface CheckInCardProps {
  initialStatus?: TodayAttendanceStatus | null;
  onAttendanceUpdated?: () => void;
}

export const CheckInCard: React.FC<CheckInCardProps> = ({
  initialStatus,
  onAttendanceUpdated,
}) => {
  const { success, error } = useToast();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<TodayAttendanceStatus>(
    initialStatus || {
      date: new Date().toISOString().split('T')[0],
      isCheckedIn: false,
      isCheckedOut: false,
      checkInTime: null,
      checkOutTime: null,
      workDurationFormatted: '00:00',
      status: 'ABSENT',
    }
  );

  // Live Digital Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
    }
  }, [initialStatus]);

  const handleCheckIn = async () => {
    setIsLoading(true);
    try {
      const res = await attendanceService.checkIn();
      setStatus((prev) => ({
        ...prev,
        isCheckedIn: true,
        isCheckedOut: false,
        checkInTime: res.attendance.checkInTime || new Date().toISOString(),
        status: 'PRESENT',
      }));
      success('Checked in successfully! Have a productive workday.');
      onAttendanceUpdated?.();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to check in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
    try {
      const res = await attendanceService.checkOut();
      setStatus((prev) => ({
        ...prev,
        isCheckedOut: true,
        checkOutTime: res.attendance.checkOutTime || new Date().toISOString(),
        workDurationFormatted: res.attendance.workDurationFormatted || '08:15',
      }));
      success('Checked out successfully. Thank you for your work!');
      onAttendanceUpdated?.();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to check out.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-white via-slate-50/50 to-emerald-50/20 rounded-2xl border border-slate-200/90 p-6 shadow-subtle relative overflow-hidden">
      {/* Decorative subtle background accents */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-emerald-100/40 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        {/* Left: Clock & Date */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-700 shrink-0">
            <Clock className="w-6 h-6 animate-pulse-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-slate-900 font-mono">
                {currentTime || '09:00:00 AM'}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 mt-0.5">{currentDate}</p>
          </div>
        </div>

        {/* Center: Current Status Tag */}
        <div className="flex flex-col items-start md:items-center px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Today's Attendance Status
          </span>
          <div className="flex items-center gap-2 mt-1">
            {status.isCheckedIn && !status.isCheckedOut ? (
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span>Present</span>
                <span className="text-xs font-normal text-slate-500">
                  (Since {formatTime(status.checkInTime)})
                </span>
              </div>
            ) : status.isCheckedIn && status.isCheckedOut ? (
              <div className="flex items-center gap-1.5 text-slate-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Checked Out</span>
                <span className="text-xs font-normal text-slate-500">
                  ({status.workDurationFormatted || '08:30'} hrs logged)
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-700 font-bold text-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Not Checked In</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {!status.isCheckedIn ? (
            <Button
              variant="success"
              size="lg"
              onClick={handleCheckIn}
              isLoading={isLoading}
              leftIcon={<LogIn className="w-5 h-5" />}
              className="w-full sm:w-auto shadow-md shadow-emerald-600/20"
            >
              Check In Now &rarr;
            </Button>
          ) : !status.isCheckedOut ? (
            <Button
              variant="danger"
              size="lg"
              onClick={handleCheckOut}
              isLoading={isLoading}
              leftIcon={<LogOut className="w-5 h-5" />}
              className="w-full sm:w-auto shadow-md shadow-rose-600/20"
            >
              Check Out &rarr;
            </Button>
          ) : (
            <div className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Shift Complete For Today</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
