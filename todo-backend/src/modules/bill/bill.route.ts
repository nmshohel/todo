import { Router } from 'express';
import {
  createBill,
  getBills,
  getBillById,
  updateBill,
  updateBillStatus,
  archiveBill,
  unarchiveBill,
  getOrganizationLedger,
  deleteBill,
  getBillStats,
} from './bill.controller.js';
import {
  createBillSchema,
  updateBillSchema,
  updateBillStatusSchema,
  billQuerySchema,
  billLedgerQuerySchema,
} from './bill.validation.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Protect all bill routes
router.use(authMiddleware);

router.post('/', validateRequest({ body: createBillSchema }), createBill);
router.get('/', validateRequest({ query: billQuerySchema }), getBills);
router.get('/stats', getBillStats);
router.get(
  '/ledger',
  validateRequest({ query: billLedgerQuerySchema }),
  getOrganizationLedger
);
router.get('/:id', getBillById);
router.patch('/:id', validateRequest({ body: updateBillSchema }), updateBill);
router.patch(
  '/:id/status',
  validateRequest({ body: updateBillStatusSchema }),
  updateBillStatus
);
router.patch('/:id/archive', archiveBill);
router.patch('/:id/unarchive', unarchiveBill);
router.delete('/:id', deleteBill);

export const billRoutes = router;
