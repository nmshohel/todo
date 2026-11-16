import { z } from 'zod';

export const createOfficeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Office name is required')
    .max(100, 'Office name cannot exceed 100 characters'),
});

export const updateOfficeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Office name cannot be empty')
    .max(100, 'Office name cannot exceed 100 characters'),
});

export type CreateOfficeInput = z.infer<typeof createOfficeSchema>;
export type UpdateOfficeInput = z.infer<typeof updateOfficeSchema>;

