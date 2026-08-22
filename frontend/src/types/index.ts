export type UserRole = 'ADMIN' | 'EMPLOYEE';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE';

export type LeaveType = 'PAID_TIME_OFF' | 'SICK_LEAVE' | 'UNPAID_LEAVE';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type ComponentType = 'EARNING' | 'DEDUCTION';

export type CalculationType = 'PERCENTAGE' | 'FIXED_AMOUNT';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  mustChangePassword?: boolean;
}

export interface Employee {
  id: string;
  employeeId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  personalEmail?: string;
  company?: string;
  department: string;
  designation: string;
  managerName?: string;
  location?: string;
  joiningDate: string;
  baseWage: number;
  currentStatus: AttendanceStatus;
  avatarUrl?: string;
  bio?: string;
  whatILoveAboutJob?: string;
  interestsAndHobbies?: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  nationality?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressZip?: string;
  skills?: string[];
  certifications?: string[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  bankName?: string;
  accountNumber?: string;
  bankAccountNo?: string;
  ifscCode?: string;
  bankIfsc?: string;
  panNumber?: string;
  uanNumber?: string;
  todayAttendance?: {
    checkInTime?: string;
    checkOutTime?: string;
    status?: AttendanceStatus;
  };
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employee?: {
    id: string;
    fullName: string;
    employeeId: string;
    department: string;
    designation?: string;
    avatarUrl?: string;
  };
  date: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  workHours?: number | null;
  workDurationFormatted?: string | null;
  extraHours?: number | null;
  status: AttendanceStatus;
  notes?: string | null;
}

export interface AttendanceSummary {
  daysPresent: number;
  daysAbsent: number;
  leaveDays: number;
  halfDays: number;
  totalWorkingDays: number;
  totalWorkHours: number;
  totalExtraHours: number;
  attendanceRate?: number;
}

export interface TodayAttendanceStatus {
  date: string;
  isCheckedIn: boolean;
  isCheckedOut: boolean;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  workDurationFormatted?: string | null;
  status: AttendanceStatus;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employee?: {
    id: string;
    fullName: string;
    employeeId: string;
    department: string;
    avatarUrl?: string;
  };
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  attachmentUrl?: string | null;
  status: LeaveStatus;
  adminComments?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  createdAt: string;
}

export interface LeaveBalance {
  paidTimeOff: {
    total: number;
    used: number;
    available: number;
  };
  sickTimeOff: {
    total: number;
    used: number;
    available: number;
  };
  unpaidLeave: {
    used: number;
  };
}

export interface SalaryComponent {
  id?: string;
  name: string;
  type: ComponentType;
  calculationType: CalculationType;
  calculationBasis: string;
  value: number;
  monthlyAmount?: number;
  annualAmount?: number;
  percentageDisplay?: string;
  description?: string;
  calculatedAmount?: number;
}

export interface SalaryStructure {
  employeeId: string;
  employeeName?: string;
  department?: string;
  designation?: string;
  baseWage: number;
  monthlyGross?: number;
  grossWage?: number;
  monthlyNet?: number;
  netTakeHome?: number;
  totalDeductions?: number;
  annualCTC?: number;
  ctc?: number;
  workingDaysPerWeek?: number;
  breakTimeHours?: number;
  components: SalaryComponent[];
}

export interface Payslip {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  month: string;
  year: number;
  workingDays: number;
  presentDays: number;
  leaveDays: number;
  baseWage: number;
  grossEarnings: number;
  totalDeductions: number;
  netPay: number;
  earnings: { name: string; amount: number }[];
  deductions: { name: string; amount: number }[];
  generatedDate: string;
}

export interface DashboardAdminData {
  totalEmployees: number;
  presentToday: number;
  onLeaveToday: number;
  absentToday: number;
  pendingLeaveRequests: number;
  attendanceRate: number;
  recentEmployees: Employee[];
  recentLeaves: LeaveRequest[];
}

export interface DashboardEmployeeData {
  employee: Employee;
  todayAttendance: TodayAttendanceStatus;
  monthlySummary: AttendanceSummary;
  leaveBalance: LeaveBalance;
  recentLeaves: LeaveRequest[];
}
