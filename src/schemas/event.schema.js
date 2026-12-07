import { z } from 'zod';

export const eventSchema = z.object({
    club_id: z.coerce
    .number({ invalid_type_error: 'club_id must be a number'})
    .int('club_id must be an integer')
    .positive('club_id must be positive'),
    title: z
    .string({ required_error: 'Event title is required'})
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(150, 'Title must not exceed 150 characters'),
    date: z
    .string({required_error: 'Event date is required'})
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
})