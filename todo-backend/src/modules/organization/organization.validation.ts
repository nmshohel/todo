import { z } from 'zod';

export const createOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Organization name is required')
    .max(100, 'Organization name cannot exceed 100 characters'),
});

export const updateOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Organization name cannot be empty')
    .max(100, 'Organization name cannot exceed 100 characters'),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;

