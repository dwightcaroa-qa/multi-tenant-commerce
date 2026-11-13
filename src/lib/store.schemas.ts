import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().min(1).max(100), brand: z.string().trim().max(120), model: z.string().trim().min(1).max(200),
  size: z.string().trim().max(80), condition: z.string().trim().max(200),
  price: z.number().int().min(0), image: z.string(),
  stock: z.number().int().min(0).default(1), sold: z.number().int().min(0).default(0),
  category: z.string().trim().min(1).max(100),
});