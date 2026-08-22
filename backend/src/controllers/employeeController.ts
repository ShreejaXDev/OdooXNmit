import { Request, Response } from 'express';
import { body } from 'express-validator';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { generateEmployeeId, generateTemporaryPassword } from '../utils/idGenerator';
import { hashPassword } from '../utils/auth';
import { ROLES } from '../config/constants';
import { calculateSalaryStructure, DEFAULT_SALARY_COMPONENTS } from '../utils/salaryCalculator';
import { getTodayDateString } from '../utils/dateHelpers';

export const createEmployeeValidators = [
  body('firstName').notEmpty().withMessage('First name is required').trim(),
  body('lastName').notEmpty().withMessage('Last name is required').trim(),
  body('email').isEmail().withMessage('Valid email address is required').trim(),
  body('department').notEmpty().withMessage('Department is required').trim(),
  body('designation').notEmpty().withMessage('Designation is required').trim(),
];

/**
 * Admin Creates a New Employee
 * Automatically generates Employee ID and Temporary Password
 */
export const createEmployee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      companyCode,
      department,
      designation,
      joiningDate,
      employmentType,
      dateOfBirth,
      gender,
      maritalStatus,
      bloodGroup,
      bio,
      addressStreet,
      addressCity,
      addressState,
      addressZip,
      addressCountry,
      emergencyContactName,
      emergencyContactPhone,
      emergencyRelation,
      bankName,
      bankAccountNo,
      bankIfsc,
      bankBranch,
      panNumber,
      skills,
      certifications,
      baseWage,
    } = req.body;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (existingUser) {
      return sendError(res, 'An account with this email address already exists', 409);
    }

    const joinDateObj = joiningDate ? new Date(joiningDate) : new Date();

    // 1. Auto-generate Employee ID
    const generatedEmployeeId = await generateEmployeeId(
      firstName.trim(),
      lastName.trim(),
      joinDateObj,
      companyCode || 'OI'
    );

    // 2. Auto-generate Temporary Password
    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await hashPassword(temporaryPassword);

    // 3. Create User and Employee in a single transaction
    const initialBaseWage = baseWage ? parseFloat(baseWage) : 50000;
    const salaryResult = calculateSalaryStructure(initialBaseWage, DEFAULT_SALARY_COMPONENTS);

    const newUser = await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        passwordHash,
        role: ROLES.EMPLOYEE,
        mustChangePassword: true,
        isActive: true,
        employee: {
          create: {
            employeeId: generatedEmployeeId,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            fullName: `${firstName.trim()} ${lastName.trim()}`,
            email: email.trim().toLowerCase(),
            phone: phone ? phone.trim() : null,
            company: company ? company.trim() : 'Odoo India',
            companyCode: companyCode ? companyCode.trim().toUpperCase() : 'OI',
            department: department ? department.trim() : 'Engineering',
            designation: designation ? designation.trim() : 'Software Engineer',
            joiningDate: joinDateObj,
            employmentType: employmentType || 'Full-time',
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            gender: gender || null,
            maritalStatus: maritalStatus || null,
            bloodGroup: bloodGroup || null,
            bio: bio || null,
            addressStreet: addressStreet || null,
            addressCity: addressCity || null,
            addressState: addressState || null,
            addressZip: addressZip || null,
            addressCountry: addressCountry || 'India',
            emergencyContactName: emergencyContactName || null,
            emergencyContactPhone: emergencyContactPhone || null,
            emergencyRelation: emergencyRelation || null,
            bankName: bankName || null,
            bankAccountNo: bankAccountNo || null,
            bankIfsc: bankIfsc || null,
            bankBranch: bankBranch || null,
            panNumber: panNumber || null,
            skills: skills ? (typeof skills === 'string' ? skills : JSON.stringify(skills)) : '[]',
            certifications: certifications
              ? (typeof certifications === 'string' ? certifications : JSON.stringify(certifications))
              : '[]',
            currentStatus: 'ABSENT', // initial until check-in
          },
        },
      },
      include: {
        employee: true,
      },
    });

    // Create default Salary Structure
    if (newUser.employee) {
      await prisma.salaryStructure.create({
        data: {
          employeeId: newUser.employee.id,
          baseWage: salaryResult.baseWage,
          monthlyGross: salaryResult.monthlyGross,
          monthlyNet: salaryResult.monthlyNet,
          annualCTC: salaryResult.annualCTC,
          effectiveDate: joinDateObj,
          components: {
            create: salaryResult.components.map((comp) => ({
              name: comp.name,
              type: comp.type,
              calculationType: comp.calculationType,
              calculationBasis: comp.calculationBasis,
              value: comp.value,
              monthlyAmount: comp.monthlyAmount,
              annualAmount: comp.annualAmount,
              order: comp.order,
            })),
          },
        },
      });
    }

    return sendSuccess(
      res,
      {
        employee: newUser.employee,
        credentials: {
          employeeId: generatedEmployeeId,
          email: newUser.email,
          temporaryPassword,
          note: 'Share these credentials with the employee. They will be prompted to change their password upon first login.',
        },
      },
      'Employee created successfully',
      201
    );
  } catch (error: any) {
    return sendError(res, 'Error creating employee', 500, error.message);
  }
};

/**
 * Get all employees with search & filtering (Admin)
 */
export const getEmployees = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      search,
      department,
      status,
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {
      user: {
        isActive: true,
      },
    };

    if (search) {
      const searchStr = (search as string).trim();
      where.OR = [
        { fullName: { contains: searchStr } },
        { firstName: { contains: searchStr } },
        { lastName: { contains: searchStr } },
        { employeeId: { contains: searchStr.toUpperCase() } },
        { email: { contains: searchStr } },
        { designation: { contains: searchStr } },
      ];
    }

    if (department && department !== 'All') {
      where.department = department as string;
    }

    if (status && status !== 'All') {
      where.currentStatus = status as string;
    }

    const [total, employees] = await Promise.all([
      prisma.employee.count({ where }),
      prisma.employee.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortBy as string]: sortOrder as 'asc' | 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
              isActive: true,
            },
          },
          salaryStructure: {
            select: {
              monthlyGross: true,
              monthlyNet: true,
              annualCTC: true,
            },
          },
        },
      }),
    ]);

    // Parse JSON fields
    const formatted = employees.map((emp) => ({
      ...emp,
      skills: JSON.parse(emp.skills || '[]'),
      certifications: JSON.parse(emp.certifications || '[]'),
      documents: JSON.parse(emp.documents || '[]'),
    }));

    return sendSuccess(
      res,
      formatted,
      'Employees retrieved successfully',
      200,
      {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      }
    );
  } catch (error: any) {
    return sendError(res, 'Error fetching employees', 500, error.message);
  }
};

/**
 * Get employee profile by ID
 */
export const getEmployeeById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const employee = await prisma.employee.findFirst({
      where: {
        OR: [{ id }, { employeeId: id }],
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        },
        salaryStructure: {
          include: {
            components: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    if (!employee) {
      return sendError(res, 'Employee not found', 404);
    }

    // Role-based visibility check
    const isOwner = req.user?.dbEmployeeId === employee.id || req.user?.id === employee.userId;
    const isAdmin = req.user?.role === ROLES.ADMIN;

    if (!isOwner && !isAdmin) {
      // Return public view only
      return sendSuccess(res, {
        id: employee.id,
        employeeId: employee.employeeId,
        firstName: employee.firstName,
        lastName: employee.lastName,
        fullName: employee.fullName,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        company: employee.company,
        avatarUrl: employee.avatarUrl,
        currentStatus: employee.currentStatus,
      });
    }

    // Fetch today's attendance
    const todayStr = getTodayDateString();
    const todayAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: todayStr,
        },
      },
    });

    const formatted = {
      ...employee,
      skills: JSON.parse(employee.skills || '[]'),
      certifications: JSON.parse(employee.certifications || '[]'),
      documents: JSON.parse(employee.documents || '[]'),
      todayAttendance,
    };

    return sendSuccess(res, formatted, 'Employee retrieved successfully');
  } catch (error: any) {
    return sendError(res, 'Error fetching employee details', 500, error.message);
  }
};

/**
 * Update employee profile
 * Admin can edit all fields; Employees can edit only phone, address, bio, skills, certifications
 */
export const updateEmployee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const isAdmin = req.user?.role === ROLES.ADMIN;

    const existingEmployee = await prisma.employee.findFirst({
      where: { OR: [{ id }, { employeeId: id }] },
    });

    if (!existingEmployee) {
      return sendError(res, 'Employee not found', 404);
    }

    const isOwner = req.user?.dbEmployeeId === existingEmployee.id || req.user?.id === existingEmployee.userId;

    if (!isAdmin && !isOwner) {
      return sendError(res, 'Unauthorized to edit this employee', 403);
    }

    let updateData: any = {};

    if (isAdmin) {
      // Admin has full edit privileges
      const {
        firstName,
        lastName,
        email,
        phone,
        company,
        department,
        designation,
        joiningDate,
        employmentType,
        dateOfBirth,
        gender,
        maritalStatus,
        bloodGroup,
        bio,
        addressStreet,
        addressCity,
        addressState,
        addressZip,
        addressCountry,
        emergencyContactName,
        emergencyContactPhone,
        emergencyRelation,
        bankName,
        bankAccountNo,
        bankIfsc,
        bankBranch,
        panNumber,
        skills,
        certifications,
        documents,
        currentStatus,
      } = req.body;

      if (firstName || lastName) {
        const fn = firstName || existingEmployee.firstName;
        const ln = lastName || existingEmployee.lastName;
        updateData.firstName = fn;
        updateData.lastName = ln;
        updateData.fullName = `${fn} ${ln}`;
      }

      if (email && email !== existingEmployee.email) {
        updateData.email = email.trim().toLowerCase();
        // Update user email as well
        await prisma.user.update({
          where: { id: existingEmployee.userId },
          data: { email: email.trim().toLowerCase() },
        });
      }

      if (phone !== undefined) updateData.phone = phone;
      if (company !== undefined) updateData.company = company;
      if (department !== undefined) updateData.department = department;
      if (designation !== undefined) updateData.designation = designation;
      if (joiningDate !== undefined) updateData.joiningDate = new Date(joiningDate);
      if (employmentType !== undefined) updateData.employmentType = employmentType;
      if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
      if (gender !== undefined) updateData.gender = gender;
      if (maritalStatus !== undefined) updateData.maritalStatus = maritalStatus;
      if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup;
      if (bio !== undefined) updateData.bio = bio;
      if (addressStreet !== undefined) updateData.addressStreet = addressStreet;
      if (addressCity !== undefined) updateData.addressCity = addressCity;
      if (addressState !== undefined) updateData.addressState = addressState;
      if (addressZip !== undefined) updateData.addressZip = addressZip;
      if (addressCountry !== undefined) updateData.addressCountry = addressCountry;
      if (emergencyContactName !== undefined) updateData.emergencyContactName = emergencyContactName;
      if (emergencyContactPhone !== undefined) updateData.emergencyContactPhone = emergencyContactPhone;
      if (emergencyRelation !== undefined) updateData.emergencyRelation = emergencyRelation;
      if (bankName !== undefined) updateData.bankName = bankName;
      if (bankAccountNo !== undefined) updateData.bankAccountNo = bankAccountNo;
      if (bankIfsc !== undefined) updateData.bankIfsc = bankIfsc;
      if (bankBranch !== undefined) updateData.bankBranch = bankBranch;
      if (panNumber !== undefined) updateData.panNumber = panNumber;
      if (currentStatus !== undefined) updateData.currentStatus = currentStatus;

      if (skills !== undefined) {
        updateData.skills = typeof skills === 'string' ? skills : JSON.stringify(skills);
      }
      if (certifications !== undefined) {
        updateData.certifications = typeof certifications === 'string' ? certifications : JSON.stringify(certifications);
      }
      if (documents !== undefined) {
        updateData.documents = typeof documents === 'string' ? documents : JSON.stringify(documents);
      }
    } else {
      // Employee has restricted edit permissions
      const {
        phone,
        bio,
        addressStreet,
        addressCity,
        addressState,
        addressZip,
        addressCountry,
        emergencyContactName,
        emergencyContactPhone,
        emergencyRelation,
        skills,
        certifications,
      } = req.body;

      if (phone !== undefined) updateData.phone = phone;
      if (bio !== undefined) updateData.bio = bio;
      if (addressStreet !== undefined) updateData.addressStreet = addressStreet;
      if (addressCity !== undefined) updateData.addressCity = addressCity;
      if (addressState !== undefined) updateData.addressState = addressState;
      if (addressZip !== undefined) updateData.addressZip = addressZip;
      if (addressCountry !== undefined) updateData.addressCountry = addressCountry;
      if (emergencyContactName !== undefined) updateData.emergencyContactName = emergencyContactName;
      if (emergencyContactPhone !== undefined) updateData.emergencyContactPhone = emergencyContactPhone;
      if (emergencyRelation !== undefined) updateData.emergencyRelation = emergencyRelation;

      if (skills !== undefined) {
        updateData.skills = typeof skills === 'string' ? skills : JSON.stringify(skills);
      }
      if (certifications !== undefined) {
        updateData.certifications = typeof certifications === 'string' ? certifications : JSON.stringify(certifications);
      }
    }

    const updated = await prisma.employee.update({
      where: { id: existingEmployee.id },
      data: updateData,
      include: {
        salaryStructure: {
          include: { components: true },
        },
      },
    });

    return sendSuccess(
      res,
      {
        ...updated,
        skills: JSON.parse(updated.skills || '[]'),
        certifications: JSON.parse(updated.certifications || '[]'),
        documents: JSON.parse(updated.documents || '[]'),
      },
      'Employee profile updated successfully'
    );
  } catch (error: any) {
    return sendError(res, 'Error updating employee', 500, error.message);
  }
};

/**
 * Upload Avatar / Profile Picture
 */
export const uploadAvatarHandler = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const existingEmployee = await prisma.employee.findFirst({
      where: { OR: [{ id }, { employeeId: id }] },
    });

    if (!existingEmployee) {
      return sendError(res, 'Employee not found', 404);
    }

    const isOwner = req.user?.dbEmployeeId === existingEmployee.id || req.user?.id === existingEmployee.userId;
    const isAdmin = req.user?.role === ROLES.ADMIN;

    if (!isOwner && !isAdmin) {
      return sendError(res, 'Unauthorized to upload avatar for this employee', 403);
    }

    if (!req.file) {
      return sendError(res, 'No image file uploaded', 400);
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    const updated = await prisma.employee.update({
      where: { id: existingEmployee.id },
      data: { avatarUrl },
    });

    return sendSuccess(res, { avatarUrl: updated.avatarUrl }, 'Avatar uploaded successfully');
  } catch (error: any) {
    return sendError(res, 'Error uploading avatar', 500, error.message);
  }
};

/**
 * Delete / Deactivate employee (Admin)
 */
export const deleteEmployee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const existingEmployee = await prisma.employee.findFirst({
      where: { OR: [{ id }, { employeeId: id }] },
    });

    if (!existingEmployee) {
      return sendError(res, 'Employee not found', 404);
    }

    // Deactivate user account and mark employee as ABSENT
    await prisma.$transaction([
      prisma.user.update({
        where: { id: existingEmployee.userId },
        data: { isActive: false },
      }),
      prisma.employee.update({
        where: { id: existingEmployee.id },
        data: { currentStatus: 'ABSENT' },
      }),
    ]);

    return sendSuccess(res, null, 'Employee deactivated successfully');
  } catch (error: any) {
    return sendError(res, 'Error deleting employee', 500, error.message);
  }
};
