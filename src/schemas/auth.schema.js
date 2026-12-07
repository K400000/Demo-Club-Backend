import { z } from 'zod';

export const registerSchema = z.object({
    name: z
    .string({required_error: 'Name is required'})
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100),
    email: z
    .string({required_error: 'Email is required'})
    .trim()
    .toLowerCase()
    .pipe(z.email('Invalid email format')),
    password: z
    .string({required_error: 'Password is required'})
    .min(8 ,'Password must be at least 8 characters'),
    club_id: z.coerce
    .number({invalid_type_error: 'club_id must be a number'})
    .int()
    .positive()
})

export const loginSchema = z.object({
    email: z
    .string({required_error: 'Email is required'})
    .trim()
    .toLowerCase()
    .pipe(z.email('Invalid email format')),
    password: z
    .string({required_error: 'Password is required'})
    .min(1, 'Password is required'),
})