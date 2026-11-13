import { z } from 'zod';

export const masterContactSchema = z.object({
  storeId: z.string().uuid(),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().regex(/^[0-9]{8,15}$/),
});
export const masterAccessSchema = z.object({ storeId: z.string().uuid(), suspended: z.boolean() });