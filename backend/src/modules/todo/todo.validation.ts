import { z } from 'zod';

export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1000 characters')
    .optional(),
  status: z.enum(['Pending', 'Ongoing', 'Done']).optional(),
});

export const updateTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title cannot exceed 200 characters')
    .optional(),
  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1000 characters')
    .optional(),
  status: z.enum(['Pending', 'Ongoing', 'Done']).optional(),
});

export const updateTodoStatusSchema = z.object({
  status: z.enum(['Pending', 'Ongoing', 'Done']),
});

export const todoQuerySchema = z.object({
  status: z.enum(['Pending', 'Ongoing', 'Done']).optional(),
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

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type UpdateTodoStatusInput = z.infer<typeof updateTodoStatusSchema>;
export type TodoQueryInput = z.infer<typeof todoQuerySchema>;
