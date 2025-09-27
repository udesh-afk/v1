import { z } from 'zod';

export const outPassSchema = z.object({
  campusId: z.string().min(1, 'Campus is required'),
  hostelId: z.string().min(1, 'Hostel is required'),
  reason: z.enum(['normal', 'leave', 'sick']),
  overnight: z.boolean(),
  validUntil: z.string().min(1, 'Valid until is required'),
  note: z.string().max(500).optional().or(z.literal('')),
});

export type OutPassFormValues = z.infer<typeof outPassSchema>;
