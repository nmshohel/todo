import { Router } from 'express';
import {
  createOffice,
  getOffices,
  updateOffice,
  deleteOffice,
} from './office.controller.js';
import {
  createOfficeSchema,
  updateOfficeSchema,
} from './office.validation.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Protect all office routes
router.use(authMiddleware);

router.post('/', validateRequest({ body: createOfficeSchema }), createOffice);
router.get('/', getOffices);
router.patch('/:id', validateRequest({ body: updateOfficeSchema }), updateOffice);
router.delete('/:id', deleteOffice);

export const officeRoutes = router;

