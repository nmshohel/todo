import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, getMe } from './auth.controller.js';
import { registerSchema, loginSchema } from './auth.validation.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Rate limiter for authentication endpoints to protect against brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  '/register',
  authLimiter,
  validateRequest({ body: registerSchema }),
  register
);

router.post(
  '/login',
  authLimiter,
  validateRequest({ body: loginSchema }),
  login
);

router.post('/logout', logout);

router.get('/me', authMiddleware, getMe);

export const authRoutes = router;
