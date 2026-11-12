import { Router } from 'express';
import { register, login, logout, getMe } from './auth.controller.js';
import { registerSchema, loginSchema } from './auth.validation.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post(
  '/register',
  validateRequest({ body: registerSchema }),
  register
);

router.post(
  '/login',
  validateRequest({ body: loginSchema }),
  login
);

router.post('/logout', logout);

router.get('/me', authMiddleware, getMe);

export const authRoutes = router;

