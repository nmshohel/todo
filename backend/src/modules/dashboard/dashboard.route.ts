import { Router } from 'express';
import { getDashboardSummary } from './dashboard.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Protect dashboard route
router.use(authMiddleware);

router.get('/summary', getDashboardSummary);

export const dashboardRoutes = router;

