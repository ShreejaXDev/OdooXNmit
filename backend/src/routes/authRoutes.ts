import { Router } from 'express';
import {
  login,
  loginValidators,
  getMe,
  changePassword,
  changePasswordValidators,
  registerAdmin,
  logout,
} from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';

const router = Router();

router.post('/login', validate(loginValidators), login);
router.post('/register-admin', registerAdmin);
router.get('/me', authenticate, getMe);
router.post('/change-password', authenticate, validate(changePasswordValidators), changePassword);
router.post('/logout', authenticate, logout);

export default router;
