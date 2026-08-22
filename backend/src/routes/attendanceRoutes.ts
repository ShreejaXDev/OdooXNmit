import { Router } from 'express';
import {
  checkIn,
  checkOut,
  getTodayStatus,
  getMyAttendance,
  getAllAttendance,
  overrideAttendance,
} from '../controllers/attendanceController';
import { authenticate } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/roleMiddleware';

const router = Router();

// Employee: Check in
router.post('/check-in', authenticate, checkIn);

// Employee: Check out
router.post('/check-out', authenticate, checkOut);

// Employee: Get today's real-time attendance status
router.get('/today', authenticate, getTodayStatus);

// Employee: Get personal attendance history and monthly summary
router.get('/my-history', authenticate, getMyAttendance);

// Admin: Get all employees' attendance records
router.get('/all', authenticate, requireAdmin, getAllAttendance);

// Admin: Manually mark or override attendance
router.post('/override', authenticate, requireAdmin, overrideAttendance);

export default router;
