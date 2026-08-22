export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const DEPARTMENTS = [
  'All Departments',
  'Engineering',
  'Design',
  'Product',
  'Marketing',
  'Finance',
  'Human Resources',
  'Operations',
  'Sales',
];

export const ATTENDANCE_STATUS_LABELS: Record<string, { label: string; color: string; bg: string; border: string }> = {
  PRESENT: {
    label: 'Present',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  ABSENT: {
    label: 'Absent',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  HALF_DAY: {
    label: 'Half Day',
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
  LEAVE: {
    label: 'On Leave',
    color: 'text-sky-700',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
  },
};

export const LEAVE_TYPE_LABELS: Record<string, string> = {
  PAID_TIME_OFF: 'Paid Time Off',
  SICK_LEAVE: 'Sick Leave',
  UNPAID_LEAVE: 'Unpaid Leave',
};

export const LEAVE_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: {
    label: 'Pending Review',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
  },
  APPROVED: {
    label: 'Approved',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
  },
  REJECTED: {
    label: 'Rejected',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
  },
};

export const DEMO_ACCOUNTS = [
  {
    role: 'ADMIN',
    name: 'Sarah Jenkins (HR Admin)',
    loginId: 'admin@dayflow.com',
    password: 'Admin@123456',
    description: 'Full administrative & HR rights',
  },
  {
    role: 'EMPLOYEE',
    name: 'John Doe (Engineering)',
    loginId: 'OIJO20230001',
    password: 'Password@123',
    description: 'Senior Frontend Engineer (Present)',
  },
  {
    role: 'EMPLOYEE',
    name: 'Jane Smith (Design)',
    loginId: 'OIJA20230002',
    password: 'Password@123',
    description: 'Lead UI/UX Designer (On Leave)',
  },
  {
    role: 'EMPLOYEE',
    name: 'Michael Chen (Backend)',
    loginId: 'michael.chen@dayflow.com',
    password: 'Password@123',
    description: 'Backend Architect',
  },
  {
    role: 'EMPLOYEE',
    name: 'Priya Patel (Marketing)',
    loginId: 'priya.patel@dayflow.com',
    password: 'Password@123',
    description: 'Marketing Specialist (Absent)',
  },
];
