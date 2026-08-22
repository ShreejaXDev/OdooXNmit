import React, { useState } from 'react';
import { AttendanceStatus } from '../../types';
import { getInitials } from '../../utils/formatters';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  status?: AttendanceStatus;
  className?: string;
  showStatusIndicator?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name = 'User',
  size = 'md',
  status,
  className = '',
  showStatusIndicator = false,
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm font-semibold',
    lg: 'w-12 h-12 text-base font-semibold',
    xl: 'w-16 h-16 text-lg font-bold',
    '2xl': 'w-24 h-24 text-2xl font-bold',
  };

  const statusSize = {
    xs: 'w-2 h-2',
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
    xl: 'w-4 h-4',
    '2xl': 'w-5 h-5',
  };

  const statusColors = {
    PRESENT: 'bg-emerald-500 ring-white',
    ABSENT: 'bg-amber-500 ring-white',
    HALF_DAY: 'bg-orange-500 ring-white',
    LEAVE: 'bg-sky-500 ring-white',
  };

  const initials = getInitials(name);

  // Generate consistent soft gradient for initial background
  const colors = [
    'from-blue-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-purple-500 to-violet-600',
    'from-rose-500 to-pink-600',
    'from-amber-500 to-orange-600',
  ];
  const colorIndex = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % colors.length;
  const gradient = colors[colorIndex];

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {src && !imageError ? (
        <img
          src={src}
          alt={name}
          onError={() => setImageError(true)}
          className={`${sizeClasses[size]} rounded-full object-cover ring-1 ring-slate-200/80 shadow-subtle`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-subtle ring-1 ring-white/20`}
        >
          {initials}
        </div>
      )}

      {showStatusIndicator && status && (
        <span
          className={`absolute bottom-0 right-0 ${statusSize[size]} rounded-full ring-2 ${statusColors[status]} shadow-sm`}
          title={`Status: ${status}`}
        />
      )}
    </div>
  );
};
