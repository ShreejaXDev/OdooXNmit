export const ROLES = {
  ADMIN: 'ADMIN',
  EMPLOYEE: 'EMPLOYEE',
} as const;

export const ATTENDANCE_STATUS = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  HALF_DAY: 'HALF_DAY',
  LEAVE: 'LEAVE',
} as const;

export const LEAVE_TYPES = {
  PAID_TIME_OFF: 'PAID_TIME_OFF',
  SICK_LEAVE: 'SICK_LEAVE',
  UNPAID_LEAVE: 'UNPAID_LEAVE',
} as const;

export const LEAVE_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

export const COMPONENT_TYPES = {
  EARNING: 'EARNING',
  DEDUCTION: 'DEDUCTION',
} as const;

export const CALCULATION_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED_AMOUNT: 'FIXED_AMOUNT',
} as const;

export const DEFAULT_DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Marketing',
  'Sales',
  'Finance',
  'Design',
  'Operations',
];

export const STANDARD_WORK_HOURS_PER_DAY = 8.0;
