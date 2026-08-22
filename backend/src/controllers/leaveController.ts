import { Response } from 'express';
import { body } from 'express-validator';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ATTENDANCE_STATUS, LEAVE_STATUS, LEAVE_TYPES, ROLES } from '../config/constants';
import { calculateDaysBetween, getTodayDateString } from '../utils/dateHelpers';

export const createLeaveValidators = [
  body('leaveType')
    .isIn([LEAVE_TYPES.PAID_TIME_OFF, LEAVE_TYPES.SICK_LEAVE, LEAVE_TYPES.UNPAID_LEAVE])
    .withMessage('Invalid leave type. Allowed: PAID_TIME_OFF, SICK_LEAVE, UNPAID_LEAVE'),
  body('startDate').isISO8601().withMessage('Valid start date is required (YYYY-MM-DD)'),
  body('endDate').isISO8601().withMessage('Valid end date is required (YYYY-MM-DD)'),
  body('reason').notEmpty().withMessage('Reason for leave is required').trim(),
];

/**
 * Employee Applies for Leave
 */
export const applyLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found', 404);
    }

    const { leaveType, startDate, endDate, reason, numberOfDays } = req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return sendError(res, 'End date cannot be before start date', 400);
    }

    const computedDays = numberOfDays ? parseFloat(numberOfDays) : calculateDaysBetween(start, end);

    // Handle file attachment if uploaded
    let attachmentUrl = null;
    if (req.file) {
      attachmentUrl = `/uploads/documents/${req.file.filename}`;
    }

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        employeeId,
        leaveType,
        startDate: start,
        endDate: end,
        numberOfDays: computedDays,
        reason: reason.trim(),
        attachmentUrl,
        status: LEAVE_STATUS.PENDING,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            fullName: true,
            email: true,
            department: true,
          },
        },
      },
    });

    return sendSuccess(res, leaveRequest, 'Leave request submitted successfully', 201);
  } catch (error: any) {
    return sendError(res, 'Error submitting leave request', 500, error.message);
  }
};

/**
 * Employee: Get Own Leave Requests
 */
export const getMyLeaveRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found', 404);
    }

    const { status, year } = req.query;

    const where: any = { employeeId };
    if (status && status !== 'All') {
      where.status = status as string;
    }

    if (year) {
      const yearNum = parseInt(year as string, 10);
      where.startDate = {
        gte: new Date(yearNum, 0, 1),
        lte: new Date(yearNum, 11, 31),
      };
    }

    const requests = await prisma.leaveRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, requests, 'Leave requests retrieved successfully');
  } catch (error: any) {
    return sendError(res, 'Error fetching leave requests', 500, error.message);
  }
};

/**
 * Employee: Get Leave Balance & Summary
 */
export const getLeaveBalance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found', 404);
    }

    const currentYear = new Date().getFullYear();
    const approvedLeaves = await prisma.leaveRequest.findMany({
      where: {
        employeeId,
        status: LEAVE_STATUS.APPROVED,
        startDate: {
          gte: new Date(currentYear, 0, 1),
          lte: new Date(currentYear, 11, 31),
        },
      },
    });

    let paidLeaveUsed = 0;
    let sickLeaveUsed = 0;
    let unpaidLeaveUsed = 0;

    for (const req of approvedLeaves) {
      if (req.leaveType === LEAVE_TYPES.PAID_TIME_OFF) paidLeaveUsed += req.numberOfDays;
      else if (req.leaveType === LEAVE_TYPES.SICK_LEAVE) sickLeaveUsed += req.numberOfDays;
      else if (req.leaveType === LEAVE_TYPES.UNPAID_LEAVE) unpaidLeaveUsed += req.numberOfDays;
    }

    const ANNUAL_PAID_ALLOWANCE = 18;
    const ANNUAL_SICK_ALLOWANCE = 12;

    return sendSuccess(res, {
      paidTimeOff: {
        total: ANNUAL_PAID_ALLOWANCE,
        used: paidLeaveUsed,
        available: Math.max(0, ANNUAL_PAID_ALLOWANCE - paidLeaveUsed),
      },
      sickTimeOff: {
        total: ANNUAL_SICK_ALLOWANCE,
        used: sickLeaveUsed,
        available: Math.max(0, ANNUAL_SICK_ALLOWANCE - sickLeaveUsed),
      },
      unpaidLeave: {
        used: unpaidLeaveUsed,
      },
      year: currentYear,
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching leave balance', 500, error.message);
  }
};

/**
 * Admin: Get All Leave Requests
 */
export const getAllLeaveRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      status,
      leaveType,
      employeeId,
      department,
      page = 1,
      limit = 50,
      search,
    } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (status && status !== 'All') {
      where.status = status as string;
    }

    if (leaveType && leaveType !== 'All') {
      where.leaveType = leaveType as string;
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

    const [total, requests] = await Promise.all([
      prisma.leaveRequest.count({ where }),
      prisma.leaveRequest.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: [{ createdAt: 'desc' }],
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
            },
          },
        },
      }),
    ]);

    return sendSuccess(res, requests, 'Leave requests retrieved successfully', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching leave requests', 500, error.message);
  }
};

/**
 * Admin: Approve Leave Request
 * Automatically populates attendance records with LEAVE status and updates employee status
 */
export const approveLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { adminComments } = req.body;

    const leave = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { employee: true },
    });

    if (!leave) {
      return sendError(res, 'Leave request not found', 404);
    }

    if (leave.status === LEAVE_STATUS.APPROVED) {
      return sendError(res, 'Leave request is already approved', 400);
    }

    const todayStr = getTodayDateString();

    // 1. Update Leave Status
    const approved = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: LEAVE_STATUS.APPROVED,
        adminComments: adminComments || null,
        reviewedAt: new Date(),
        reviewedBy: req.user?.email || 'Admin',
      },
      include: { employee: true },
    });

    // 2. Iterate each date in the range and upsert attendance record as LEAVE
    const cur = new Date(leave.startDate);
    const end = new Date(leave.endDate);

    while (cur <= end) {
      const dayOfWeek = cur.getDay(); // 0 = Sunday, 6 = Saturday
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        const dateStr = getTodayDateString(cur);
        await prisma.attendance.upsert({
          where: {
            employeeId_date: {
              employeeId: leave.employeeId,
              date: dateStr,
            },
          },
          create: {
            employeeId: leave.employeeId,
            date: dateStr,
            status: ATTENDANCE_STATUS.LEAVE,
            notes: `Approved Leave: ${leave.leaveType}`,
          },
          update: {
            status: ATTENDANCE_STATUS.LEAVE,
            notes: `Approved Leave: ${leave.leaveType}`,
          },
        });
      }
      cur.setDate(cur.getDate() + 1);
    }

    // 3. If today falls within the leave period, update employee's status indicator to LEAVE
    const todayDate = new Date(todayStr);
    if (todayDate >= leave.startDate && todayDate <= leave.endDate) {
      await prisma.employee.update({
        where: { id: leave.employeeId },
        data: { currentStatus: ATTENDANCE_STATUS.LEAVE },
      });
    }

    return sendSuccess(res, approved, 'Leave request approved successfully');
  } catch (error: any) {
    return sendError(res, 'Error approving leave request', 500, error.message);
  }
};

/**
 * Admin: Reject Leave Request
 */
export const rejectLeave = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { reason, adminComments } = req.body;

    const leave = await prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!leave) {
      return sendError(res, 'Leave request not found', 404);
    }

    const rejectionComment = adminComments || reason || 'Leave request rejected by Administrator';

    const updated = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: LEAVE_STATUS.REJECTED,
        adminComments: rejectionComment,
        reviewedAt: new Date(),
        reviewedBy: req.user?.email || 'Admin',
      },
      include: { employee: true },
    });

    return sendSuccess(res, updated, 'Leave request rejected');
  } catch (error: any) {
    return sendError(res, 'Error rejecting leave request', 500, error.message);
  }
};
