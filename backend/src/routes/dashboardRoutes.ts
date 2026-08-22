import { Router } from 'express';
import {
  getAdminDashboard,
  getEmployeeDashboard,
} from '../controllers/dashboardController';
import { authenticate } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/roleMiddleware';

const router = Router();

// Admin Dashboard KPIs and summary
router.get('/admin', authenticate, requireAdmin, getAdminDashboard);

// Employee Dashboard KPIs and summary
router.get('/employee', authenticate, getEmployeeDashboard);

export default router;
