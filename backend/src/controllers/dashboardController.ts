import { Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { getTodayDateString, calculateWorkDuration } from '../utils/dateHelpers';
import { ATTENDANCE_STATUS, LEAVE_STATUS, LEAVE_TYPES } from '../config/constants';

/**
 * Admin Dashboard Overview Metrics & Activity
 */
export const getAdminDashboard = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const todayStr = getTodayDateString();

    const [
      totalEmployees,
      todayAttendances,
      pendingLeaves,
      recentEmployees,
      recentLeaves,
    ] = await Promise.all([
      // Total active employees
      prisma.employee.count({
        where: { user: { isActive: true } },
      }),

      // Today's attendances
      prisma.attendance.findMany({
        where: { date: todayStr },
        include: {
          employee: {
            select: {
              id: true,
              employeeId: true,
              fullName: true,
              department: true,
              designation: true,
              avatarUrl: true,
            },
          },
        },
      }),

      // Pending leave requests count
      prisma.leaveRequest.count({
        where: { status: LEAVE_STATUS.PENDING },
      }),

      // Recent 5 joined employees
      prisma.employee.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        where: { user: { isActive: true } },
        select: {
          id: true,
          employeeId: true,
          fullName: true,
          department: true,
          designation: true,
          joiningDate: true,
          avatarUrl: true,
          currentStatus: true,
        },
      }),

      // Recent 5 leave requests
      prisma.leaveRequest.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              employeeId: true,
              fullName: true,
              department: true,
              avatarUrl: true,
            },
          },
        },
      }),
    ]);

    // Breakdown today's attendance
    const presentTodayCount = todayAttendances.filter(
      (a) => a.status === ATTENDANCE_STATUS.PRESENT || a.status === ATTENDANCE_STATUS.HALF_DAY
    ).length;

    const onLeaveTodayCount = todayAttendances.filter(
      (a) => a.status === ATTENDANCE_STATUS.LEAVE
    ).length;

    const absentTodayCount = Math.max(0, totalEmployees - (presentTodayCount + onLeaveTodayCount));

    return sendSuccess(res, {
      stats: {
        totalEmployees,
        presentToday: presentTodayCount,
        onLeaveToday: onLeaveTodayCount,
        absentToday: absentTodayCount,
        pendingLeaveRequests: pendingLeaves,
        attendanceRate:
          totalEmployees > 0
            ? Math.round((presentTodayCount / totalEmployees) * 100)
            : 0,
      },
      todayAttendancesSummary: todayAttendances.slice(0, 10),
      recentEmployees,
      recentLeaves,
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching admin dashboard metrics', 500, error.message);
  }
};

/**
 * Employee Dashboard Summary
 */
export const getEmployeeDashboard = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found', 404);
    }

    const todayStr = getTodayDateString();
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const monthPrefix = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;

    const [
      employee,
      todayAttendance,
      monthAttendances,
      leaveRequests,
      recentLeaves,
    ] = await Promise.all([
      prisma.employee.findUnique({
        where: { id: employeeId },
      }),
      prisma.attendance.findUnique({
        where: {
          employeeId_date: {
            employeeId,
            date: todayStr,
          },
        },
      }),
      prisma.attendance.findMany({
        where: {
          employeeId,
          date: { startsWith: monthPrefix },
        },
      }),
      prisma.leaveRequest.findMany({
        where: {
          employeeId,
          status: LEAVE_STATUS.APPROVED,
          startDate: {
            gte: new Date(currentYear, 0, 1),
            lte: new Date(currentYear, 11, 31),
          },
        },
      }),
      prisma.leaveRequest.findMany({
        where: { employeeId },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    if (!employee) {
      return sendError(res, 'Employee not found', 404);
    }

    // Attendance stats for current month
    let daysPresent = 0;
    let daysAbsent = 0;
    let leaveDays = 0;
    let totalWorkHours = 0;
    let totalExtraHours = 0;

    for (const a of monthAttendances) {
      if (a.status === ATTENDANCE_STATUS.PRESENT) daysPresent++;
      else if (a.status === ATTENDANCE_STATUS.ABSENT) daysAbsent++;
      else if (a.status === ATTENDANCE_STATUS.LEAVE) leaveDays++;
      else if (a.status === ATTENDANCE_STATUS.HALF_DAY) daysPresent += 0.5;

      totalWorkHours += a.workHours;
      totalExtraHours += a.extraHours;
    }

    // Leave allowance summary
    let paidLeaveUsed = 0;
    let sickLeaveUsed = 0;
    let unpaidLeaveUsed = 0;

    for (const lr of leaveRequests) {
      if (lr.leaveType === LEAVE_TYPES.PAID_TIME_OFF) paidLeaveUsed += lr.numberOfDays;
      else if (lr.leaveType === LEAVE_TYPES.SICK_LEAVE) sickLeaveUsed += lr.numberOfDays;
      else if (lr.leaveType === LEAVE_TYPES.UNPAID_LEAVE) unpaidLeaveUsed += lr.numberOfDays;
    }

    // Real-time duration if currently checked in
    let durationSoFar = '00:00';
    if (todayAttendance?.checkInTime && !todayAttendance?.checkOutTime) {
      const calc = calculateWorkDuration(todayAttendance.checkInTime, new Date());
      durationSoFar = calc.formattedDuration;
    }

    return sendSuccess(res, {
      employee: {
        id: employee.id,
        employeeId: employee.employeeId,
        firstName: employee.firstName,
        lastName: employee.lastName,
        fullName: employee.fullName,
        department: employee.department,
        designation: employee.designation,
        avatarUrl: employee.avatarUrl,
        currentStatus: employee.currentStatus,
      },
      today: {
        date: todayStr,
        isCheckedIn: !!todayAttendance?.checkInTime,
        isCheckedOut: !!todayAttendance?.checkOutTime,
        checkInTime: todayAttendance?.checkInTime || null,
        checkOutTime: todayAttendance?.checkOutTime || null,
        workDurationFormatted: todayAttendance?.checkOutTime
          ? todayAttendance.workDurationFormatted
          : durationSoFar,
        status: todayAttendance?.status || 'NOT_CHECKED_IN',
      },
      monthlySummary: {
        month: currentMonth,
        year: currentYear,
        daysPresent,
        daysAbsent,
        leaveDays,
        totalWorkingDays: 22,
        totalWorkHours: parseFloat(totalWorkHours.toFixed(2)),
        totalExtraHours: parseFloat(totalExtraHours.toFixed(2)),
      },
      leaveBalance: {
        paidTimeOff: { total: 18, used: paidLeaveUsed, available: Math.max(0, 18 - paidLeaveUsed) },
        sickTimeOff: { total: 12, used: sickLeaveUsed, available: Math.max(0, 12 - sickLeaveUsed) },
        unpaidLeave: { used: unpaidLeaveUsed },
      },
      recentLeaves,
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching employee dashboard metrics', 500, error.message);
  }
};
