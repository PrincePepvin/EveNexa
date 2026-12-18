import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import {
  forgotPassword,
  loginAdmin,
  loginCustomer,
  logout,
  registerCustomer,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

router.post('/register', registrationLimiter, registerCustomer);
router.post('/login', credentialLimiter, loginCustomer);
router.post('/admin/login', credentialLimiter, loginAdmin);
router.post('/forgot-password', resetLimiter, forgotPassword);
router.post('/reset-password', resetLimiter, resetPassword);
router.post('/logout', authenticate, logout);

export default router;
