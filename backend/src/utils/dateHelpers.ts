import { STANDARD_WORK_HOURS_PER_DAY } from '../config/constants';

/**
 * Returns date in YYYY-MM-DD format (local/normalized)
 */
export function getTodayDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates work duration in decimal hours and formatted "HH:MM"
 */
export function calculateWorkDuration(
  checkIn: Date,
  checkOut: Date
): {
  workHours: number;
  formattedDuration: string;
  extraHours: number;
} {
  const diffMs = checkOut.getTime() - checkIn.getTime();
  if (diffMs <= 0) {
    return {
      workHours: 0,
      formattedDuration: '00:00',
      extraHours: 0,
    };
  }

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const workHours = parseFloat((totalMinutes / 60).toFixed(2));
  const formattedDuration = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  
  // Overtime beyond standard hours
  const extraHours = workHours > STANDARD_WORK_HOURS_PER_DAY
    ? parseFloat((workHours - STANDARD_WORK_HOURS_PER_DAY).toFixed(2))
    : 0;

  return {
    workHours,
    formattedDuration,
    extraHours,
  };
}

/**
 * Calculates number of days between two dates inclusive
 */
export function calculateDaysBetween(startDate: Date, endDate: Date): number {
  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
}
