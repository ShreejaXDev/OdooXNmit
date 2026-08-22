import { Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { calculateWorkDuration, getTodayDateString } from '../utils/dateHelpers';
import { ATTENDANCE_STATUS, ROLES } from '../config/constants';

/**
 * Employee Daily Check-In
 */
export const checkIn = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found for this account', 404);
    }

    const todayStr = getTodayDateString();
    const now = new Date();

    // Check if employee already checked in today
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: todayStr,
        },
      },
    });

    if (existingAttendance && existingAttendance.checkInTime) {
      return sendError(
        res,
        `Already checked in today at ${existingAttendance.checkInTime.toLocaleTimeString()}`,
        400,
        {
          checkInTime: existingAttendance.checkInTime,
          status: existingAttendance.status,
        }
      );
    }

    // Upsert attendance record & update employee status to PRESENT
    const result = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId,
          date: todayStr,
        },
      },
      create: {
        employeeId,
        date: todayStr,
        checkInTime: now,
        status: ATTENDANCE_STATUS.PRESENT,
      },
      update: {
        checkInTime: now,
        status: ATTENDANCE_STATUS.PRESENT,
      },
    });

    await prisma.employee.update({
      where: { id: employeeId },
      data: { currentStatus: ATTENDANCE_STATUS.PRESENT },
    });

    return sendSuccess(
      res,
      {
        date: result.date,
        checkInTime: result.checkInTime,
        status: result.status,
        formattedTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      'Checked in successfully'
    );
  } catch (error: any) {
    return sendError(res, 'Check-in failed', 500, error.message);
  }
};

/**
 * Employee Daily Check-Out
 */
export const checkOut = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found for this account', 404);
    }

    const todayStr = getTodayDateString();
    const now = new Date();

    const attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: todayStr,
        },
      },
    });

    if (!attendance || !attendance.checkInTime) {
      return sendError(res, 'Cannot check out before checking in', 400);
    }

    if (attendance.checkOutTime) {
      return sendError(
        res,
        `Already checked out today at ${attendance.checkOutTime.toLocaleTimeString()}`,
        400,
        {
          checkInTime: attendance.checkInTime,
          checkOutTime: attendance.checkOutTime,
          workHours: attendance.workHours,
          workDurationFormatted: attendance.workDurationFormatted,
        }
      );
    }

    // Calculate work hours and formatted duration
    const { workHours, formattedDuration, extraHours } = calculateWorkDuration(
      attendance.checkInTime,
      now
    );

    const finalStatus = workHours < 4.0 ? ATTENDANCE_STATUS.HALF_DAY : ATTENDANCE_STATUS.PRESENT;

    const result = await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOutTime: now,
        workHours,
        workDurationFormatted: formattedDuration,
        extraHours,
        status: finalStatus,
      },
    });

    return sendSuccess(
      res,
      {
        date: result.date,
        checkInTime: result.checkInTime,
        checkOutTime: result.checkOutTime,
        workHours: result.workHours,
        workDurationFormatted: result.workDurationFormatted,
        extraHours: result.extraHours,
        status: result.status,
      },
      'Checked out successfully'
    );
  } catch (error: any) {
    return sendError(res, 'Check-out failed', 500, error.message);
  }
};

/**
 * Get Today's Real-Time Status for Logged-In Employee
 */
export const getTodayStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee profile not found', 404);
    }

    const todayStr = getTodayDateString();
    const attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: todayStr,
        },
      },
    });

    const isCheckedIn = !!(attendance && attendance.checkInTime);
    const isCheckedOut = !!(attendance && attendance.checkOutTime);

    let durationSoFar = '00:00';
    if (isCheckedIn && !isCheckedOut && attendance.checkInTime) {
      const { formattedDuration } = calculateWorkDuration(attendance.checkInTime, new Date());
      durationSoFar = formattedDuration;
    }

    return sendSuccess(res, {
      date: todayStr,
      isCheckedIn,
      isCheckedOut,
      checkInTime: attendance?.checkInTime || null,
      checkOutTime: attendance?.checkOutTime || null,
      workHours: attendance?.workHours || 0,
      workDurationFormatted: isCheckedOut ? attendance?.workDurationFormatted : durationSoFar,
      extraHours: attendance?.extraHours || 0,
      status: attendance?.status || 'NOT_CHECKED_IN',
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching today attendance status', 500, error.message);
  }
};

/**
 * Employee Attendance History & Monthly Stats
 */
export const getMyAttendance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee profile not found', 404);
    }

    const { month, year, startDate, endDate } = req.query;

    const where: any = { employeeId };

    const currentYear = year ? parseInt(year as string, 10) : new Date().getFullYear();
    const currentMonth = month ? parseInt(month as string, 10) : new Date().getMonth() + 1;

    if (startDate && endDate) {
      where.date = {
        gte: startDate as string,
        lte: endDate as string,
      };
    } else if (month && year) {
      const monthPrefix = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;
      where.date = {
        startsWith: monthPrefix,
      };
    }

    const records = await prisma.attendance.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    // Compute Summary Statistics
    let daysPresent = 0;
    let daysAbsent = 0;
    let leaveDays = 0;
    let halfDays = 0;
    let totalWorkHours = 0;
    let totalExtraHours = 0;

    for (const rec of records) {
      if (rec.status === ATTENDANCE_STATUS.PRESENT) daysPresent++;
      else if (rec.status === ATTENDANCE_STATUS.ABSENT) daysAbsent++;
      else if (rec.status === ATTENDANCE_STATUS.LEAVE) leaveDays++;
      else if (rec.status === ATTENDANCE_STATUS.HALF_DAY) {
        halfDays++;
        daysPresent += 0.5;
      }
      totalWorkHours += rec.workHours;
      totalExtraHours += rec.extraHours;
    }

    return sendSuccess(res, {
      records,
      summary: {
        totalDaysLogged: records.length,
        daysPresent,
        daysAbsent,
        leaveDays,
        halfDays,
        totalWorkingDays: 22, // Standard working days per month
        totalWorkHours: parseFloat(totalWorkHours.toFixed(2)),
        totalExtraHours: parseFloat(totalExtraHours.toFixed(2)),
        month: currentMonth,
        year: currentYear,
      },
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching attendance history', 500, error.message);
  }
};

/**
 * Admin: Get All Employees' Attendance Records
 */
export const getAllAttendance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      date,
      month,
      year,
      employeeId,
      department,
      status,
      page = 1,
      limit = 50,
      search,
    } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (date) {
      where.date = date as string;
    } else if (month && year) {
      const monthPrefix = `${year}-${(month as string).padStart(2, '0')}`;
      where.date = { startsWith: monthPrefix };
    }

    if (status && status !== 'All') {
      where.status = status as string;
    }

    if (employeeId) {
      where.employee = {
        OR: [{ id: employeeId as string }, { employeeId: employeeId as string }],
      };
    }

    if (department && department !== 'All') {
      where.employee = {
        ...where.employee,
        department: department as string,
      };
    }

    if (search) {
      const searchStr = (search as string).trim();
      where.employee = {
        ...where.employee,
        OR: [
          { fullName: { contains: searchStr } },
          { employeeId: { contains: searchStr.toUpperCase() } },
          { email: { contains: searchStr } },
        ],
      };
    }

    const [total, records] = await Promise.all([
      prisma.attendance.count({ where }),
      prisma.attendance.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        include: {
          employee: {
            select: {
              id: true,
              employeeId: true,
              fullName: true,
              firstName: true,
              lastName: true,
              email: true,
              department: true,
              designation: true,
              avatarUrl: true,
              currentStatus: true,
            },
          },
        },
      }),
    ]);

    return sendSuccess(res, records, 'Attendance records retrieved', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching attendance records', 500, error.message);
  }
};

/**
 * Admin: Override or Manually Mark Attendance
 */
export const overrideAttendance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { employeeId, date, checkInTime, checkOutTime, status, notes } = req.body;

    if (!employeeId || !date) {
      return sendError(res, 'employeeId and date are required', 400);
    }

    const employee = await prisma.employee.findFirst({
      where: { OR: [{ id: employeeId }, { employeeId }] },
    });

    if (!employee) {
      return sendError(res, 'Employee not found', 404);
    }

    const inTime = checkInTime ? new Date(checkInTime) : null;
    const outTime = checkOutTime ? new Date(checkOutTime) : null;

    let workHours = 0;
    let formattedDuration = '00:00';
    let extraHours = 0;

    if (inTime && outTime) {
      const calc = calculateWorkDuration(inTime, outTime);
      workHours = calc.workHours;
      formattedDuration = calc.formattedDuration;
      extraHours = calc.extraHours;
    }

    const attendance = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date,
        },
      },
      create: {
        employeeId: employee.id,
        date,
        checkInTime: inTime,
        checkOutTime: outTime,
        workHours,
        workDurationFormatted: formattedDuration,
        extraHours,
        status: status || ATTENDANCE_STATUS.PRESENT,
        notes,
      },
      update: {
        checkInTime: inTime,
        checkOutTime: outTime,
        workHours,
        workDurationFormatted: formattedDuration,
        extraHours,
        status: status || ATTENDANCE_STATUS.PRESENT,
        notes,
      },
      include: {
        employee: true,
      },
    });

    return sendSuccess(res, attendance, 'Attendance updated successfully');
  } catch (error: any) {
    return sendError(res, 'Error overriding attendance', 500, error.message);
  }
};
