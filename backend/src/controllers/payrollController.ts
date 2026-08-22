import { Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ENV } from '../config/env';
import { ROLES } from '../config/constants';
import { calculateSalaryStructure, RawSalaryComponentInput } from '../utils/salaryCalculator';

/**
 * Employee: View Own Permitted Salary Structure
 */
export const getMySalary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!ENV.ALLOW_EMPLOYEE_SALARY_VIEW) {
      return sendError(res, 'Salary information is restricted by company policy', 403);
    }

    const employeeId = req.user?.dbEmployeeId;
    if (!employeeId) {
      return sendError(res, 'Employee record not found', 404);
    }

    const salaryStructure = await prisma.salaryStructure.findUnique({
      where: { employeeId },
      include: {
        components: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!salaryStructure) {
      return sendError(res, 'Salary structure not yet configured for this employee', 404);
    }

    return sendSuccess(res, salaryStructure, 'Salary structure retrieved');
  } catch (error: any) {
    return sendError(res, 'Error fetching salary details', 500, error.message);
  }
};

/**
 * Admin: Get All Employees' Payroll Overview
 */
export const getAllPayroll = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { search, department, page = 1, limit = 50 } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {
      user: { isActive: true },
    };

    if (department && department !== 'All') {
      where.department = department as string;
    }

    if (search) {
      const searchStr = (search as string).trim();
      where.OR = [
        { fullName: { contains: searchStr } },
        { employeeId: { contains: searchStr.toUpperCase() } },
        { email: { contains: searchStr } },
      ];
    }

    const [total, employees] = await Promise.all([
      prisma.employee.count({ where }),
      prisma.employee.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { fullName: 'asc' },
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
          joiningDate: true,
          salaryStructure: {
            include: {
              components: {
                orderBy: { order: 'asc' },
              },
            },
          },
        },
      }),
    ]);

    // Calculate total company payroll outlay
    let totalMonthlyPayroll = 0;
    let totalAnnualCTC = 0;

    for (const emp of employees) {
      if (emp.salaryStructure) {
        totalMonthlyPayroll += emp.salaryStructure.monthlyGross;
        totalAnnualCTC += emp.salaryStructure.annualCTC;
      }
    }

    return sendSuccess(res, employees, 'Payroll overview retrieved', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      summary: {
        totalMonthlyPayroll: Math.round(totalMonthlyPayroll * 100) / 100,
        totalAnnualCTC: Math.round(totalAnnualCTC * 100) / 100,
      },
    });
  } catch (error: any) {
    return sendError(res, 'Error fetching payroll overview', 500, error.message);
  }
};

/**
 * Admin: Get Specific Employee Salary Structure & Components
 */
export const getEmployeeSalary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const employee = await prisma.employee.findFirst({
      where: { OR: [{ id }, { employeeId: id }] },
      select: {
        id: true,
        employeeId: true,
        fullName: true,
        department: true,
        designation: true,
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

    return sendSuccess(res, employee, 'Employee salary configuration retrieved');
  } catch (error: any) {
    return sendError(res, 'Error fetching employee salary', 500, error.message);
  }
};

/**
 * Admin: Configure / Update Employee Salary Structure and Components
 */
export const updateEmployeeSalary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { baseWage, components } = req.body;

    if (!baseWage || isNaN(baseWage)) {
      return sendError(res, 'Valid baseWage is required', 400);
    }

    const employee = await prisma.employee.findFirst({
      where: { OR: [{ id }, { employeeId: id }] },
    });

    if (!employee) {
      return sendError(res, 'Employee not found', 404);
    }

    const numericBaseWage = parseFloat(baseWage);
    const componentsInput: RawSalaryComponentInput[] = components || [];

    // Calculate dynamic values
    const calculation = calculateSalaryStructure(numericBaseWage, componentsInput);

    const existingSalary = await prisma.salaryStructure.findUnique({
      where: { employeeId: employee.id },
    });

    let updated: any;

    if (existingSalary) {
      await prisma.salaryComponent.deleteMany({
        where: { salaryStructureId: existingSalary.id },
      });

      updated = await prisma.salaryStructure.update({
        where: { id: existingSalary.id },
        data: {
          baseWage: calculation.baseWage,
          monthlyGross: calculation.monthlyGross,
          monthlyNet: calculation.monthlyNet,
          annualCTC: calculation.annualCTC,
          components: {
            create: calculation.components.map((c) => ({
              name: c.name,
              type: c.type,
              calculationType: c.calculationType,
              calculationBasis: c.calculationBasis,
              value: c.value,
              monthlyAmount: c.monthlyAmount,
              annualAmount: c.annualAmount,
              order: c.order,
            })),
          },
        },
        include: {
          components: {
            orderBy: { order: 'asc' },
          },
        },
      });
    } else {
      updated = await prisma.salaryStructure.create({
        data: {
          employeeId: employee.id,
          baseWage: calculation.baseWage,
          monthlyGross: calculation.monthlyGross,
          monthlyNet: calculation.monthlyNet,
          annualCTC: calculation.annualCTC,
          components: {
            create: calculation.components.map((c) => ({
              name: c.name,
              type: c.type,
              calculationType: c.calculationType,
              calculationBasis: c.calculationBasis,
              value: c.value,
              monthlyAmount: c.monthlyAmount,
              annualAmount: c.annualAmount,
              order: c.order,
            })),
          },
        },
        include: {
          components: {
            orderBy: { order: 'asc' },
          },
        },
      });
    }

    return sendSuccess(res, updated, 'Salary structure updated successfully');
  } catch (error: any) {
    return sendError(res, 'Error updating salary structure', 500, error.message);
  }
};

/**
 * Admin: Generate Monthly Payslip Snapshot
 */
export const generatePayslip = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { employeeId, month, year } = req.body;

    if (!employeeId || !month || !year) {
      return sendError(res, 'employeeId, month, and year are required', 400);
    }

    const employee = await prisma.employee.findFirst({
      where: { OR: [{ id: employeeId }, { employeeId }] },
      include: {
        salaryStructure: {
          include: { components: true },
        },
      },
    });

    if (!employee || !employee.salaryStructure) {
      return sendError(res, 'Employee or salary structure not found', 404);
    }

    // Count present days and leave days for the month
    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);
    const monthPrefix = `${yearNum}-${monthNum.toString().padStart(2, '0')}`;

    const attendances = await prisma.attendance.findMany({
      where: {
        employeeId: employee.id,
        date: { startsWith: monthPrefix },
      },
    });

    const presentDays = attendances.filter((a) => a.status === 'PRESENT').length;
    const halfDays = attendances.filter((a) => a.status === 'HALF_DAY').length;
    const leaveDays = attendances.filter((a) => a.status === 'LEAVE').length;

    const grossSalary = employee.salaryStructure.monthlyGross;
    const netSalary = employee.salaryStructure.monthlyNet;
    const totalDeductions = Math.round((grossSalary - netSalary) * 100) / 100;

    const breakdownSnapshot = {
      employee: {
        id: employee.id,
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        department: employee.department,
        designation: employee.designation,
        bankAccountNo: employee.bankAccountNo,
        panNumber: employee.panNumber,
      },
      salaryStructure: {
        baseWage: employee.salaryStructure.baseWage,
        monthlyGross: employee.salaryStructure.monthlyGross,
        monthlyNet: employee.salaryStructure.monthlyNet,
        annualCTC: employee.salaryStructure.annualCTC,
        components: employee.salaryStructure.components,
      },
      attendance: {
        totalWorkingDays: 22,
        presentDays: presentDays + halfDays * 0.5,
        paidLeaveDays: leaveDays,
        unpaidLeaveDays: 0,
      },
    };

    const payslip = await prisma.payslip.upsert({
      where: {
        employeeId_month_year: {
          employeeId: employee.id,
          month: monthNum,
          year: yearNum,
        },
      },
      create: {
        employeeId: employee.id,
        month: monthNum,
        year: yearNum,
        workingDays: 22,
        presentDays,
        paidLeaveDays: leaveDays,
        unpaidLeaveDays: 0,
        grossSalary,
        totalDeductions,
        netSalary,
        status: 'GENERATED',
        breakdownJson: JSON.stringify(breakdownSnapshot),
      },
      update: {
        grossSalary,
        totalDeductions,
        netSalary,
        breakdownJson: JSON.stringify(breakdownSnapshot),
      },
    });

    return sendSuccess(
      res,
      {
        ...payslip,
        breakdown: JSON.parse(payslip.breakdownJson),
      },
      'Payslip generated successfully',
      201
    );
  } catch (error: any) {
    return sendError(res, 'Error generating payslip', 500, error.message);
  }
};

/**
 * Get Payslips (Employee or Admin)
 */
export const getPayslips = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isAdmin = req.user?.role === ROLES.ADMIN;
    const { employeeId, year } = req.query;

    const where: any = {};

    if (isAdmin && employeeId) {
      where.employee = {
        OR: [{ id: employeeId as string }, { employeeId: employeeId as string }],
      };
    } else if (!isAdmin) {
      where.employeeId = req.user?.dbEmployeeId;
    }

    if (year) {
      where.year = parseInt(year as string, 10);
    }

    const payslips = await prisma.payslip.findMany({
      where,
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            fullName: true,
            department: true,
            designation: true,
          },
        },
      },
    });

    const formatted = payslips.map((p) => ({
      ...p,
      breakdown: JSON.parse(p.breakdownJson || '{}'),
    }));

    return sendSuccess(res, formatted, 'Payslips retrieved');
  } catch (error: any) {
    return sendError(res, 'Error fetching payslips', 500, error.message);
  }
};
