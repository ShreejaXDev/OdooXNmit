import { Router } from 'express';
import {
  applyLeave,
  createLeaveValidators,
  getMyLeaveRequests,
  getLeaveBalance,
  getAllLeaveRequests,
  approveLeave,
  rejectLeave,
} from '../controllers/leaveController';
import { authenticate } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/roleMiddleware';
import { validate } from '../middleware/validateMiddleware';
import { uploadDocument } from '../middleware/uploadMiddleware';

const router = Router();

// Employee: Apply for leave with optional medical/document attachment
router.post(
  '/',
  authenticate,
  uploadDocument.single('attachment'),
  validate(createLeaveValidators),
  applyLeave
);

// Employee: Get personal leave requests
router.get('/my-requests', authenticate, getMyLeaveRequests);

// Employee: Get personal leave balance summary
router.get('/balance', authenticate, getLeaveBalance);

// Admin: Get all employees' leave requests
router.get('/all', authenticate, requireAdmin, getAllLeaveRequests);

// Admin: Approve leave request
router.post('/:id/approve', authenticate, requireAdmin, approveLeave);

// Admin: Reject leave request
router.post('/:id/reject', authenticate, requireAdmin, rejectLeave);

export default router;
