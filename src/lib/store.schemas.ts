import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().min(1), brand: z.string().trim().min(1), model: z.string().trim().min(1),
  size: z.string().trim().min(1), condition: z.string().trim().min(1),
  price: z.number().int().min(0), image: z.string(),
  category: z.enum(['zapatillas','botines','formales','accesorios']),
});