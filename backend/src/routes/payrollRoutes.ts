import { Router } from 'express';
import {
  getMySalary,
  getAllPayroll,
  getEmployeeSalary,
  updateEmployeeSalary,
  generatePayslip,
  getPayslips,
} from '../controllers/payrollController';
import { authenticate } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/roleMiddleware';

const router = Router();

// Employee: View own salary structure (read-only)
router.get('/my-salary', authenticate, getMySalary);

// Admin: Get all employees' payroll summary
router.get('/all', authenticate, requireAdmin, getAllPayroll);

// Admin: Get specific employee salary configuration
router.get('/employee/:id', authenticate, requireAdmin, getEmployeeSalary);

// Admin: Configure/Update employee base wage and components
router.put('/employee/:id', authenticate, requireAdmin, updateEmployeeSalary);

// Admin: Generate monthly payslip snapshot
router.post('/generate-payslip', authenticate, requireAdmin, generatePayslip);

// Employee/Admin: View payslips
router.get('/payslips', authenticate, getPayslips);

export default router;
