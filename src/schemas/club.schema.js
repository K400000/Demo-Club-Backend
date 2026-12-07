import { z } from 'zod';
import { describe } from 'zod';

export const clubSchema = z.object({
    name: z
    .string({reqired_error: 'Club name is required'})
    .trim()
    .min(2, 'Club must be at least 2 characters')
    .max(100, 'Club name must not exceed 100 characters'),
    description: z
    .string()
    .trim()
    .max(500, 'Description must not exceed 500 characters')
    .optional(),
})