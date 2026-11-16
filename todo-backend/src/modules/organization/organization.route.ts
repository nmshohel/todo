import { Router } from 'express';
import {
  createOrganization,
  getOrganizations,
  updateOrganization,
  deleteOrganization,
} from './organization.controller.js';
import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from './organization.validation.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Protect all organization routes
router.use(authMiddleware);

router.post(
  '/',
  validateRequest({ body: createOrganizationSchema }),
  createOrganization
);
router.get('/', getOrganizations);
router.patch(
  '/:id',
  validateRequest({ body: updateOrganizationSchema }),
  updateOrganization
);
router.delete('/:id', deleteOrganization);

export const organizationRoutes = router;

