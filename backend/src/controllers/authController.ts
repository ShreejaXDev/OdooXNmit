import { Request, Response } from 'express';
import { body } from 'express-validator';
import prisma from '../utils/prisma';
import { comparePassword, generateToken, hashPassword } from '../utils/auth';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ROLES } from '../config/constants';
import { getTodayDateString } from '../utils/dateHelpers';

export const loginValidators = [
  body('loginId')
    .notEmpty()
    .withMessage('Email or Employee ID is required')
    .trim(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const changePasswordValidators = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
  body('confirmPassword')
    .custom((val, { req }) => {
      if (val !== req.body.newPassword) {
        throw new Error('Confirm password does not match new password');
      }
      return true;
    }),
];

/**
 * Handles user login for both Admin and Employee
 * Supports email or Employee ID
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { loginId, password } = req.body;

    // Search user by email or by associated employeeId
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: loginId.trim() } },
          {
            employee: {
              employeeId: { equals: loginId.trim().toUpperCase() },
            },
          },
        ],
      },
      include: {
        employee: {
          include: {
            salaryStructure: {
              include: {
                components: {
                  orderBy: { order: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return sendError(res, 'Invalid credentials. User not found.', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Your account has been deactivated. Please contact HR/Admin.', 403);
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Invalid email/employee ID or password.', 401);
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.employeeId,
    });

    // Check today's attendance status if employee
    let todayAttendance = null;
    if (user.employee) {
      const todayStr = getTodayDateString();
      todayAttendance = await prisma.attendance.findUnique({
        where: {
          employeeId_date: {
            employeeId: user.employee.id,
            date: todayStr,
          },
        },
      });
    }

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
          createdAt: user.createdAt,
        },
        employee: user.employee
          ? {
              id: user.employee.id,
              employeeId: user.employee.employeeId,
              firstName: user.employee.firstName,
              lastName: user.employee.lastName,
              fullName: user.employee.fullName,
              email: user.employee.email,
              phone: user.employee.phone,
              company: user.employee.company,
              companyCode: user.employee.companyCode,
              department: user.employee.department,
              designation: user.employee.designation,
              joiningDate: user.employee.joiningDate,
              employmentType: user.employee.employmentType,
              avatarUrl: user.employee.avatarUrl,
              currentStatus: user.employee.currentStatus,
              skills: JSON.parse(user.employee.skills || '[]'),
              certifications: JSON.parse(user.employee.certifications || '[]'),
              documents: JSON.parse(user.employee.documents || '[]'),
              todayAttendance: todayAttendance
                ? {
                    date: todayAttendance.date,
                    checkInTime: todayAttendance.checkInTime,
                    checkOutTime: todayAttendance.checkOutTime,
                    workHours: todayAttendance.workHours,
                    workDurationFormatted: todayAttendance.workDurationFormatted,
                    extraHours: todayAttendance.extraHours,
                    status: todayAttendance.status,
                  }
                : null,
            }
          : null,
      },
      'Login successful'
    );
  } catch (error: any) {
    return sendError(res, 'Login processing error', 500, error.message);
  }
};

/**
 * Returns current authenticated user and profile
 */
export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, 'Unauthorized', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        employee: {
          include: {
            salaryStructure: {
              include: {
                components: {
                  orderBy: { order: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    let todayAttendance = null;
    if (user.employee) {
      const todayStr = getTodayDateString();
      todayAttendance = await prisma.attendance.findUnique({
        where: {
          employeeId_date: {
            employeeId: user.employee.id,
            date: todayStr,
          },
        },
      });
    }

    return sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
      employee: user.employee
        ? {
            id: user.employee.id,
            employeeId: user.employee.employeeId,
            firstName: user.employee.firstName,
            lastName: user.employee.lastName,
            fullName: user.employee.fullName,
            email: user.employee.email,
            phone: user.employee.phone,
            company: user.employee.company,
            department: user.employee.department,
            designation: user.employee.designation,
            joiningDate: user.employee.joiningDate,
            employmentType: user.employee.employmentType,
            dateOfBirth: user.employee.dateOfBirth,
            gender: user.employee.gender,
            maritalStatus: user.employee.maritalStatus,
            bloodGroup: user.employee.bloodGroup,
            avatarUrl: user.employee.avatarUrl,
            bio: user.employee.bio,
            addressStreet: user.employee.addressStreet,
            addressCity: user.employee.addressCity,
            addressState: user.employee.addressState,
            addressZip: user.employee.addressZip,
            addressCountry: user.employee.addressCountry,
            emergencyContactName: user.employee.emergencyContactName,
            emergencyContactPhone: user.employee.emergencyContactPhone,
            emergencyRelation: user.employee.emergencyRelation,
            bankName: user.employee.bankName,
            bankAccountNo: user.employee.bankAccountNo,
            bankIfsc: user.employee.bankIfsc,
            bankBranch: user.employee.bankBranch,
            panNumber: user.employee.panNumber,
            skills: JSON.parse(user.employee.skills || '[]'),
            certifications: JSON.parse(user.employee.certifications || '[]'),
            documents: JSON.parse(user.employee.documents || '[]'),
            currentStatus: user.employee.currentStatus,
            todayAttendance,
          }
        : null,
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching profile', 500, error.message);
  }
};

/**
 * Changes password for logged-in user
 */
export const changePassword = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, 'Unauthorized', 401);
    }

    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const isMatch = await comparePassword(currentPassword, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect', 400);
    }

    const newHashed = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        passwordHash: newHashed,
        mustChangePassword: false,
      },
    });

    return sendSuccess(res, null, 'Password changed successfully');
  } catch (error: any) {
    return sendError(res, 'Error changing password', 500, error.message);
  }
};

/**
 * Admin registration / Initial Admin Bootstrap
 */
export const registerAdmin = async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, companyName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return sendError(res, 'email, password, firstName, and lastName are required', 400);
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.trim() },
    });

    if (existing) {
      return sendError(res, 'User with this email already exists', 409);
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.trim(),
        passwordHash,
        role: ROLES.ADMIN,
        mustChangePassword: false,
        employee: {
          create: {
            employeeId: 'ADM0001',
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            fullName: `${firstName.trim()} ${lastName.trim()}`,
            email: email.trim(),
            company: companyName || 'Odoo India',
            companyCode: 'OI',
            department: 'Human Resources',
            designation: 'HR Administrator',
            currentStatus: 'PRESENT',
          },
        },
      },
      include: {
        employee: true,
      },
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.employeeId,
    });

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        employee: user.employee,
      },
      'Admin registered successfully',
      201
    );
  } catch (error: any) {
    return sendError(res, 'Error registering admin', 500, error.message);
  }
};

/**
 * Logout
 */
export const logout = async (req: AuthenticatedRequest, res: Response) => {
  return sendSuccess(res, null, 'Logged out successfully');
};
