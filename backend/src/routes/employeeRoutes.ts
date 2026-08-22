import { Router } from 'express';
import {
  createEmployee,
  createEmployeeValidators,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  uploadAvatarHandler,
  deleteEmployee,
} from '../controllers/employeeController';
import { authenticate } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/roleMiddleware';
import { validate } from '../middleware/validateMiddleware';
import { uploadAvatar } from '../middleware/uploadMiddleware';

const router = Router();

// Admin: Get all employees list
router.get('/', authenticate, requireAdmin, getEmployees);

// Admin: Create new employee (auto-generates employee ID & initial password)
router.post('/', authenticate, requireAdmin, validate(createEmployeeValidators), createEmployee);

// Get single employee (Admin or Self/Public details)
router.get('/:id', authenticate, getEmployeeById);

// Update employee (Admin full edit, Employee restricted edit)
router.put('/:id', authenticate, updateEmployee);

// Upload profile avatar
router.post('/:id/avatar', authenticate, uploadAvatar.single('avatar'), uploadAvatarHandler);

// Admin: Deactivate employee
router.delete('/:id', authenticate, requireAdmin, deleteEmployee);

export default router;
