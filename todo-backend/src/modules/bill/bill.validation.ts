import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const optionalNullableDate = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .refine(
    (val) => {
      if (val === undefined || val === null) return true;
      if (typeof val === 'string' && val.trim() === '') return true;
      return !Number.isNaN(new Date(val).getTime());
    },
    { message: 'Invalid paid date format' }
  )
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || (typeof val === 'string' && val.trim() === '')) return null;
    return new Date(val);
  });

export const createBillSchema = z.object({
  date: z.string().or(z.date()).transform((val) => new Date(val)),
  office: z.string().regex(objectIdRegex, 'Invalid Office ID format'),
  userName: z.string().trim().min(1, 'User name is required'),
  description: z.string().trim().min(1, 'Description is required'),
  amount: z.number().min(0, 'Amount must be non-negative').optional(),
  amountPaisa: z.number().int().min(0, 'amountPaisa must be non-negative integer').optional(),
  paidAmount: z.number().min(0, 'Paid amount must be non-negative').optional(),
  paidAmountPaisa: z
    .number()
    .int()
    .min(0, 'paidAmountPaisa must be non-negative integer')
    .optional(),
  paidDate: optionalNullableDate,
  organization: z.string().regex(objectIdRegex, 'Invalid Organization ID format'),
  status: z
    .enum(['Note Not Given', 'Note Initiate', 'Bill Submit To Accounts', 'Bill Paid'])
    .optional(),
  comments: z.string().trim().optional(),
}).refine((data) => data.amount !== undefined || data.amountPaisa !== undefined, {
  message: 'Either amount (BDT) or amountPaisa must be provided',
  path: ['amount'],
});

export const updateBillSchema = z.object({
  date: z.string().or(z.date()).transform((val) => new Date(val)).optional(),
  office: z.string().regex(objectIdRegex, 'Invalid Office ID format').optional(),
  userName: z.string().trim().min(1, 'User name cannot be empty').optional(),
  description: z.string().trim().min(1, 'Description cannot be empty').optional(),
  amount: z.number().min(0, 'Amount must be non-negative').optional(),
  amountPaisa: z.number().int().min(0, 'amountPaisa must be non-negative integer').optional(),
  paidAmount: z.number().min(0, 'Paid amount must be non-negative').optional(),
  paidAmountPaisa: z
    .number()
    .int()
    .min(0, 'paidAmountPaisa must be non-negative integer')
    .optional(),
  paidDate: optionalNullableDate,
  organization: z.string().regex(objectIdRegex, 'Invalid Organization ID format').optional(),
  status: z
    .enum(['Note Not Given', 'Note Initiate', 'Bill Submit To Accounts', 'Bill Paid'])
    .optional(),
  comments: z.string().trim().optional(),
});

export const updateBillStatusSchema = z.object({
  status: z.enum(['Note Not Given', 'Note Initiate', 'Bill Submit To Accounts', 'Bill Paid']),
});

export const billQuerySchema = z.object({
  status: z.enum(['Note Not Given', 'Note Initiate', 'Bill Submit To Accounts', 'Bill Paid']).optional(),
  office: z.string().regex(objectIdRegex, 'Invalid Office ID format').optional(),
  organization: z.string().regex(objectIdRegex, 'Invalid Organization ID format').optional(),
  archived: z.enum(['true', 'false', 'all']).optional().default('false'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().trim().optional(),
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10)) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Math.min(100, Math.max(1, parseInt(val, 10))) : 10)),
});

export const ledgerQuerySchema = z.object({
  organization: z
    .string()
    .regex(objectIdRegex, 'Invalid Organization ID format')
    .optional(),
  office: z.string().regex(objectIdRegex, 'Invalid Office ID format').optional(),
  status: z
    .enum(['Note Not Given', 'Note Initiate', 'Bill Submit To Accounts', 'Bill Paid'])
    .optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().trim().optional(),
  includeArchived: z.enum(['true', 'false']).optional().default('true'),
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10)) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Math.min(100, Math.max(1, parseInt(val, 10))) : 10)),
});

export type CreateBillInput = z.infer<typeof createBillSchema>;
export type UpdateBillInput = z.infer<typeof updateBillSchema>;
export type UpdateBillStatusInput = z.infer<typeof updateBillStatusSchema>;
export type BillQueryInput = z.infer<typeof billQuerySchema>;
export type LedgerQueryInput = z.infer<typeof ledgerQuerySchema>;

