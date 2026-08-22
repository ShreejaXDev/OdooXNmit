import React from 'react';
import { Plane } from 'lucide-react';
import { AttendanceStatus } from '../../types';

interface StatusIndicatorProps {
  status: AttendanceStatus;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  showLabel = false,
  size = 'md',
  className = '',
}) => {
  if (status === 'LEAVE') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200/80 shadow-xs ${className}`}
        title="On Leave"
      >
        <Plane className="w-3 h-3 text-sky-600 shrink-0 transform -rotate-45" />
        {showLabel && <span>On Leave</span>}
      </div>
    );
  }

  if (status === 'PRESENT') {
    const dotSize = size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-2.5 h-2.5';
    return (
      <div
        className={`inline-flex items-center gap-1.5 ${showLabel ? 'px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs' : ''} ${className}`}
        title="Present"
      >
        <span className="relative flex items-center justify-center">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75`} />
          <span className={`relative inline-flex rounded-full ${dotSize} bg-emerald-500`} />
        </span>
        {showLabel && <span>Present</span>}
      </div>
    );
  }

  if (status === 'HALF_DAY') {
    const dotSize = size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-2.5 h-2.5';
    return (
      <div
        className={`inline-flex items-center gap-1.5 ${showLabel ? 'px-2 py-0.5 rounded-full text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200/80 shadow-xs' : ''} ${className}`}
        title="Half Day"
      >
        <span className={`inline-flex rounded-full ${dotSize} bg-orange-500`} />
        {showLabel && <span>Half Day</span>}
      </div>
    );
  }

  // Default: ABSENT (Yellow / Amber Dot)
  const dotSize = size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-2.5 h-2.5';
  return (
    <div
      className={`inline-flex items-center gap-1.5 ${showLabel ? 'px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs' : ''} ${className}`}
      title="Absent"
    >
      <span className={`inline-flex rounded-full ${dotSize} bg-amber-500`} />
      {showLabel && <span>Absent</span>}
    </div>
  );
};
